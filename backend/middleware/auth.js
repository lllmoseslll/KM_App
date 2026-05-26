import jwt from 'jsonwebtoken'
import Mother from '../model/Mother.js'
import Doctor from '../model/Doctor.js'

// Verify JWT and attach mother object to req — rejects non-mother tokens __Lizz
export const authMother = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ message: 'No token provided' })
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded.role !== 'mother') return res.status(403).json({ message: 'Access denied' })
    req.mother = await Mother.findById(decoded.id).select('-password')
    if (!req.mother) return res.status(401).json({ message: 'Not authorized' })
    next()
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
}

// Verify JWT and attach doctor object to req — rejects non-doctor tokens __Lizz
export const authDoctor = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1]
  if (!token) return res.status(401).json({ message: 'No token provided' })
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded.role !== 'doctor') return res.status(403).json({ message: 'Access denied' })
    req.doctor = await Doctor.findById(decoded.id).select('-password')
    if (!req.doctor) return res.status(401).json({ message: 'Not authorized' })
    next()
  } catch {
    res.status(401).json({ message: 'Invalid token' })
  }
}
