import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const noteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    addedBy: { type: String, default: 'Doctor' },
  },
  { timestamps: true },
)

const motherSchema = new mongoose.Schema(
  {
    patientId: { type: String, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phoneNumber: { type: String, required: true },
    password: { type: String, required: true },
    age: { type: Number, required: true },
    lmp: { type: Date, required: true },
    edd: { type: Date, required: true },
    previousPregnancies: { type: Number, default: 0 },
    village: { type: String, default: '' },
    languagePreference: { type: String, enum: ['English', 'Luganda'], default: 'English' },
    emergencyContact: { type: String, default: '' },
    currentRiskLevel: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Low' },
    notes: [noteSchema],
  },
  { timestamps: true },
)

motherSchema.pre('save', async function () {
  if (!this.patientId) {
    const count = await mongoose.model('Mother').countDocuments()
    this.patientId = `KMC-${String(count + 1).padStart(4, '0')}`
  }
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10)
  }
})

export default mongoose.model('Mother', motherSchema)
