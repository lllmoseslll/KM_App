import cron from 'node-cron'
import Appointment from '../model/Appointment.js'
import Mother from '../model/Mother.js'
import { sendReminderEmail } from './emailService.js'

// Daily cron at 07:00 AM — sends email reminders for appointments due tomorrow __Lizz
export const initScheduler = () => {
  cron.schedule('0 7 * * *', async () => {
    console.log('Running morning check for upcoming ANC appointments...')
    try {
      // Build tomorrow's date window (midnight to midnight) __Lizz
      const tomorrowStart = new Date()
      tomorrowStart.setDate(tomorrowStart.getDate() + 1)
      tomorrowStart.setHours(0, 0, 0, 0)

      const tomorrowEnd = new Date()
      tomorrowEnd.setDate(tomorrowEnd.getDate() + 1)
      tomorrowEnd.setHours(23, 59, 59, 999)

      // Only fetch appointments not yet reminded to avoid duplicate sends __Lizz
      const upcomingAppointments = await Appointment.find({
        scheduledDate: { $gte: tomorrowStart, $lte: tomorrowEnd },
        status: 'Scheduled',
        reminderSent: false,
      }).populate('motherId')

      for (const appointment of upcomingAppointments) {
        const mother = appointment.motherId
        if (mother && mother.email) {
          const readableDate = appointment.scheduledDate.toDateString()

          // Send branded reminder email and mark as sent __Lizz
          await sendReminderEmail(
            mother.email,
            mother.name,
            appointment.visitNumber,
            readableDate,
          )

          appointment.reminderSent = true
          await appointment.save()
          console.log(`Reminder sent to ${mother.email}`)
        }
      }
    } catch (error) {
      console.error('Error running reminder cron job:', error)
    }
  })
}
