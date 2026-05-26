import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import Doctor from '../model/Doctor.js'
import Mother from '../model/Mother.js'
import Appointment from '../model/Appointment.js'
import { authDoctor } from '../middleware/auth.js'

const router = express.Router()

// POST /api/doctor/setup — one-time doctor account creation (fails if any doctor exists) __Lizz
router.post('/setup', async (req, res) => {
  try {
    const { username, password, name } = req.body
    const exists = await Doctor.findOne({ username })
    if (exists) return res.status(400).json({ message: 'Username already taken.' })
    const doctor = new Doctor({ username, password, name })
    await doctor.save()
    res.status(201).json({ success: true, message: 'Doctor account created.' })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/doctor/login — verify credentials and return 8-hour JWT __Lizz
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body
    const doctor = await Doctor.findOne({ username })
    if (!doctor) return res.status(401).json({ message: 'Invalid credentials.' })

    const match = await bcrypt.compare(password, doctor.password)
    if (!match) return res.status(401).json({ message: 'Invalid credentials.' })

    const token = jwt.sign(
      { id: doctor._id, role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '8h' },
    )
    res.json({ success: true, token, name: doctor.name })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/doctor/stats — dashboard summary: counts, high-risk, due-this-week list __Lizz
router.get('/stats', authDoctor, async (req, res) => {
  try {
    const totalMothers = await Mother.countDocuments()

    const now = new Date()
    const weekStart = new Date(now)
    weekStart.setHours(0, 0, 0, 0)
    weekStart.setDate(now.getDate() - now.getDay())
    const weekEnd = new Date(weekStart)
    weekEnd.setDate(weekEnd.getDate() + 7)

    const appointmentsThisWeek = await Appointment.countDocuments({
      scheduledDate: { $gte: weekStart, $lte: weekEnd },
    })

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    const missedAppointments = await Appointment.countDocuments({
      status: 'Missed',
      scheduledDate: { $gte: thirtyDaysAgo },
    })

    const highRiskCases = await Mother.countDocuments({ currentRiskLevel: 'High' })

    // Mothers due for a visit this week
    const dueThisWeek = await Appointment.find({
      scheduledDate: { $gte: now, $lte: weekEnd },
      status: 'Scheduled',
    })
      .populate('motherId', 'name patientId')
      .sort('scheduledDate')
      .limit(10)

    res.json({ totalMothers, appointmentsThisWeek, missedAppointments, highRiskCases, dueThisWeek })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/doctor/attendance-chart — MongoDB aggregate for last 6 months bar chart __Lizz
router.get('/attendance-chart', authDoctor, async (req, res) => {
  try {
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const data = await Appointment.aggregate([
      { $match: { scheduledDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$scheduledDate' }, month: { $month: '$scheduledDate' } },
          total: { $sum: 1 },
          attended: { $sum: { $cond: [{ $eq: ['$status', 'Attended'] }, 1, 0] } },
          missed: { $sum: { $cond: [{ $eq: ['$status', 'Missed'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ])

    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const formatted = data.map(d => ({
      month: `${months[d._id.month - 1]} ${d._id.year}`,
      total: d.total,
      attended: d.attended,
      missed: d.missed,
    }))

    res.json(formatted)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/doctor/mothers — paginated list with search, risk filter, gestational enrichment __Lizz
router.get('/mothers', authDoctor, async (req, res) => {
  try {
    const { search, riskLevel, page = 1, limit = 20 } = req.query
    const query = {}
    if (riskLevel) query.currentRiskLevel = riskLevel
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { patientId: { $regex: search, $options: 'i' } },
        { village: { $regex: search, $options: 'i' } },
      ]
    }

    const total = await Mother.countDocuments(query)
    const mothers = await Mother.find(query)
      .select('-password -notes')
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .sort({ createdAt: -1 })

    const now = new Date()
    const enriched = await Promise.all(
      mothers.map(async mother => {
        const gestationalWeeks = Math.max(
          0,
          Math.floor((now - new Date(mother.lmp)) / (7 * 24 * 60 * 60 * 1000)),
        )
        const lastVisit = await Appointment.findOne({
          motherId: mother._id,
          status: 'Attended',
        }).sort({ scheduledDate: -1 })
        const nextVisit = await Appointment.findOne({
          motherId: mother._id,
          status: 'Scheduled',
          scheduledDate: { $gte: now },
        }).sort({ scheduledDate: 1 })

        return {
          ...mother.toObject(),
          gestationalWeeks,
          lastVisit: lastVisit?.scheduledDate || null,
          nextVisit: nextVisit?.scheduledDate || null,
        }
      }),
    )

    res.json({ mothers: enriched, total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/doctor/mothers/:id — full profile with appointments and current gestational week __Lizz
router.get('/mothers/:id', authDoctor, async (req, res) => {
  try {
    const mother = await Mother.findById(req.params.id).select('-password')
    if (!mother) return res.status(404).json({ message: 'Mother not found.' })

    const appointments = await Appointment.find({ motherId: mother._id }).sort('visitNumber')
    const now = new Date()
    const gestationalWeeks = Math.max(
      0,
      Math.floor((now - new Date(mother.lmp)) / (7 * 24 * 60 * 60 * 1000)),
    )

    res.json({ mother, appointments, gestationalWeeks })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/doctor/mothers/:id/risk — update risk classification (Low / Medium / High) __Lizz
router.patch('/mothers/:id/risk', authDoctor, async (req, res) => {
  try {
    const { riskLevel } = req.body
    const mother = await Mother.findByIdAndUpdate(
      req.params.id,
      { currentRiskLevel: riskLevel },
      { new: true },
    ).select('-password')
    res.json(mother)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/doctor/mothers/:id/notes — append clinical note with doctor's name __Lizz
router.post('/mothers/:id/notes', authDoctor, async (req, res) => {
  try {
    const { text } = req.body
    const mother = await Mother.findByIdAndUpdate(
      req.params.id,
      { $push: { notes: { text, addedBy: req.doctor.name } } },
      { new: true },
    ).select('-password')
    res.json(mother)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PATCH /api/doctor/appointments/:id — update status (Attended / Missed / Scheduled) or notes __Lizz
router.patch('/appointments/:id', authDoctor, async (req, res) => {
  try {
    const { status, notes } = req.body
    const update = {}
    if (status) update.status = status
    if (notes !== undefined) update.notes = notes
    const appointment = await Appointment.findByIdAndUpdate(req.params.id, update, { new: true })
    res.json(appointment)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/doctor/reports — monthly trend, age distribution, area breakdown aggregates __Lizz
router.get('/reports', authDoctor, async (req, res) => {
  try {
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

    const monthlyData = await Appointment.aggregate([
      { $match: { scheduledDate: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$scheduledDate' }, month: { $month: '$scheduledDate' } },
          total: { $sum: 1 },
          attended: { $sum: { $cond: [{ $eq: ['$status', 'Attended'] }, 1, 0] } },
          missed: { $sum: { $cond: [{ $eq: ['$status', 'Missed'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ])

    const ageGroups = await Mother.aggregate([
      {
        $bucket: {
          groupBy: '$age',
          boundaries: [0, 18, 25, 30, 35, 100],
          default: '35+',
          output: { count: { $sum: 1 } },
        },
      },
    ])

    const areaBreakdown = await Mother.aggregate([
      { $match: { village: { $ne: '' } } },
      { $group: { _id: '$village', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ])

    res.json({ monthlyData, ageGroups, areaBreakdown })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
