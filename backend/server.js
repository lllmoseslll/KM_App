import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import dotenv from 'dotenv'
import authRoutes from './routes/auth.js'
import motherRoutes from './routes/mothers.js'
import doctorRoutes from './routes/doctor.js'
import { initScheduler } from './services/scheduler.js'

dotenv.config()

const app = express()

// Open CORS in dev — tighten origin list before production deploy __Lizz
app.use(cors({
  origin: true,
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
}))

app.use(express.json())

// Mount API route groups __Lizz
app.use('/api/auth', authRoutes)
app.use('/api/mothers', motherRoutes)
app.use('/api/doctor', doctorRoutes)

const PORT = process.env.PORT || 5000

// Connect to MongoDB first — HTTP server only starts after a successful connection __Lizz
mongoose
  .connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 10000, // fail fast if Atlas is unreachable
  })
  .then(() => {
    console.log('Connected to Kiswa Atlas Database.')
    initScheduler()
    console.log('Automated Email Reminder Engine running.')
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`))
  })
  .catch(err => {
    console.error('Database connection failed:', err.message)
    process.exit(1)
  })
