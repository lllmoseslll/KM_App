import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const doctorSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
  },
  { timestamps: true },
)

doctorSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10)
  }
})

export default mongoose.model('Doctor', doctorSchema)
