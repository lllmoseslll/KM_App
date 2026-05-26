import express from 'express'
import Mother from '../model/Mother.js'
import Appointment from '../model/Appointment.js'
import { authMother } from '../middleware/auth.js'

const router = express.Router()

// GET /api/mothers/profile — returns profile + computed gestational week __Lizz
router.get('/profile', authMother, async (req, res) => {
  try {
    const mother = await Mother.findById(req.mother._id).select('-password')
    const now = new Date()
    const gestationalWeeks = Math.max(
      0,
      Math.floor((now - new Date(mother.lmp)) / (7 * 24 * 60 * 60 * 1000)),
    )
    res.json({ ...mother.toObject(), gestationalWeeks })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// PUT /api/mothers/profile — update editable personal fields __Lizz
router.put('/profile', authMother, async (req, res) => {
  try {
    const { name, phoneNumber, village, emergencyContact, languagePreference } = req.body
    const updated = await Mother.findByIdAndUpdate(
      req.mother._id,
      { name, phoneNumber, village, emergencyContact, languagePreference },
      { new: true },
    ).select('-password')
    res.json(updated)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// GET /api/mothers/appointments — all 8 ANC appointments for the authenticated mother __Lizz
router.get('/appointments', authMother, async (req, res) => {
  try {
    const appointments = await Appointment.find({ motherId: req.mother._id }).sort('visitNumber')
    res.json(appointments)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
