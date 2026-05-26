import mongoose from 'mongoose'

const appointmentSchema = new mongoose.Schema(
  {
    motherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Mother',
      required: true,
    },
    visitNumber: { type: Number, required: true, min: 1, max: 8 },
    scheduledDate: { type: Date, required: true },
    status: {
      type: String,
      enum: ['Scheduled', 'Attended', 'Missed'],
      default: 'Scheduled',
    },
    notes: { type: String, default: '' },
    reminderSent: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export default mongoose.model('Appointment', appointmentSchema)
