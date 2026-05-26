import express from 'express'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { GoogleGenAI } from '@google/genai'
import Mother from '../model/Mother.js'
import Appointment from '../model/Appointment.js'
import nodemailer from 'nodemailer'

const router = express.Router()

// Gemini client for AI welcome insights on registration __Lizz
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY })

// POST /api/auth/register — create mother profile, ANC schedule, send welcome email __Lizz
router.post('/register', async (req, res) => {
  try {
    const {
      name,
      email,
      phoneNumber,
      password,
      age,
      lmp,
      previousPregnancies,
      village,
      languagePreference,
      emergencyContact,
    } = req.body

    const exists = await Mother.findOne({ email })
    if (exists) return res.status(400).json({ message: 'Email already registered.' })

    // Calculate expected due date: LMP + 280 days (Naegele's rule) __Lizz
    const lmpDate = new Date(lmp)
    const eddDate = new Date(lmpDate.getTime() + 280 * 24 * 60 * 60 * 1000)

    const newMother = new Mother({
      name,
      email,
      phoneNumber,
      password,
      age,
      lmp: lmpDate,
      edd: eddDate,
      previousPregnancies: previousPregnancies || 0,
      village: village || '',
      languagePreference: languagePreference || 'English',
      emergencyContact: emergencyContact || '',
    })
    await newMother.save()

    // Auto-generate 8 ANC visit appointments at WHO-recommended gestational weeks __Lizz
    const targetWeeks = [12, 20, 26, 30, 34, 36, 38, 40]
    const scheduleArray = targetWeeks.map((week, idx) => {
      const scheduledDate = new Date(lmpDate.getTime())
      scheduledDate.setDate(scheduledDate.getDate() + week * 7)
      return { motherId: newMother._id, visitNumber: idx + 1, scheduledDate }
    })
    await Appointment.insertMany(scheduleArray)

    // Non-critical: AI welcome insight from Gemini — failure does not block registration __Lizz
    let welcomeInsight = 'Thank you for joining our tracking portal.'
    try {
      const aiResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Provide a supportive one-sentence pregnancy welcome insight for ${name}, who is ${age} years old. Include a warm greeting in Luganda.`,
      })
      welcomeInsight = aiResponse.text
    } catch {
      // skip silently
    }

    // Non-critical: welcome email — failure does not block registration __Lizz
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT || '587'),
        secure: false,
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
      })
      await transporter.sendMail({
        from: `"Kiswa Health Centre" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Welcome to Kiswa Maternal Care Portal',
        html: `
          <div style="
            font-family: 'Segoe UI', Arial, sans-serif;
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid #ede8f5;
          ">
            <!-- Brand header __Lizz -->
            <div style="background-color: #B500B2; padding: 24px 32px;">
              <h1 style="margin: 0; color: #ffffff; font-size: 20px; font-weight: 700;">
                Kiswa Health Centre
              </h1>
              <p style="margin: 4px 0 0; color: rgba(255,255,255,0.8); font-size: 13px;">
                Welcome to the Maternal Care Portal
              </p>
            </div>

            <!-- Body -->
            <div style="padding: 32px;">
              <p style="font-size: 16px; color: #0f0a1a; margin: 0 0 16px;">
                Hello <strong>${name}</strong>,
              </p>
              <p style="font-size: 14px; color: #3d3450; line-height: 1.6; margin: 0 0 20px;">
                Your profile has been created successfully. Your ANC schedule has been generated
                and you can track all your visits through the Kiswa Maternal Care app.
              </p>

              <!-- Key details block __Lizz -->
              <div style="
                background-color: #f5e8ff;
                border-left: 4px solid #B500B2;
                border-radius: 0 8px 8px 0;
                padding: 16px 20px;
                margin: 0 0 24px;
              ">
                <p style="margin: 0 0 8px; font-size: 13px; color: #6b6480;">
                  <strong style="color: #B500B2;">Patient ID:</strong> ${newMother.patientId}
                </p>
                <p style="margin: 0; font-size: 13px; color: #6b6480;">
                  <strong style="color: #B500B2;">Expected Due Date:</strong> ${eddDate.toDateString()}
                </p>
              </div>

              <!-- AI welcome message -->
              <div style="
                background-color: #f9f6ff;
                border-radius: 8px;
                padding: 16px 20px;
                margin: 0 0 24px;
                border: 1px solid #ede8f5;
              ">
                <p style="margin: 0 0 4px; font-size: 11px; font-weight: 600; color: #9a85b0; text-transform: uppercase; letter-spacing: 0.5px;">
                  Personal Message
                </p>
                <p style="margin: 0; font-size: 14px; color: #3d3450; line-height: 1.6; font-style: italic;">
                  ${welcomeInsight}
                </p>
              </div>
            </div>

            <!-- Footer -->
            <div style="
              background-color: #f9f6ff;
              padding: 16px 32px;
              border-top: 1px solid #ede8f5;
            ">
              <p style="font-size: 12px; color: #9a85b0; margin: 0; text-align: center;">
                Kiswa Health Centre · Nakawa Division, Kampala, Uganda
              </p>
            </div>
          </div>
        `,
      })
    } catch {
      // skip silently — registration must not fail because of email
    }

    // Issue 30-day JWT for immediate app access __Lizz
    const token = jwt.sign(
      { id: newMother._id, role: 'mother' },
      process.env.JWT_SECRET,
      { expiresIn: '30d' },
    )

    res.status(201).json({
      success: true,
      message: 'Registration complete.',
      token,
      edd: eddDate,
      patientId: newMother.patientId,
      mother: {
        id: newMother._id,
        patientId: newMother.patientId,
        name: newMother.name,
        email: newMother.email,
        phoneNumber: newMother.phoneNumber,
        lmp: newMother.lmp,
        edd: newMother.edd,
        age: newMother.age,
        village: newMother.village,
        languagePreference: newMother.languagePreference,
        emergencyContact: newMother.emergencyContact,
        previousPregnancies: newMother.previousPregnancies,
        currentRiskLevel: newMother.currentRiskLevel,
      },
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// POST /api/auth/login — verify password and return JWT + mother profile __Lizz
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const mother = await Mother.findOne({ email })
    if (!mother) return res.status(401).json({ message: 'Invalid email or password.' })

    const match = await bcrypt.compare(password, mother.password)
    if (!match) return res.status(401).json({ message: 'Invalid email or password.' })

    const token = jwt.sign(
      { id: mother._id, role: 'mother' },
      process.env.JWT_SECRET,
      { expiresIn: '30d' },
    )

    res.json({
      success: true,
      token,
      mother: {
        id: mother._id,
        patientId: mother.patientId,
        name: mother.name,
        email: mother.email,
        phoneNumber: mother.phoneNumber,
        lmp: mother.lmp,
        edd: mother.edd,
        age: mother.age,
        village: mother.village,
        languagePreference: mother.languagePreference,
        emergencyContact: mother.emergencyContact,
        previousPregnancies: mother.previousPregnancies,
        currentRiskLevel: mother.currentRiskLevel,
      },
    })
  } catch (error) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router
