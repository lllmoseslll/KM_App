import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

dotenv.config()

// SMTP transporter — credentials loaded from environment at startup __Lizz
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '587'),
  secure: false, // use true only for port 465
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
})

// Send ANC appointment reminder email to a registered mother __Lizz
export const sendReminderEmail = async (
  toEmail,
  motherName,
  visitNumber,
  dateString,
) => {
  const mailOptions = {
    from: `"Kiswa Health Centre" <${process.env.EMAIL_USER}>`,
    to: toEmail,
    subject: `Antenatal Care (ANC) Reminder: Visit #${visitNumber}`,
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
        <!-- Header bar with brand colour __Lizz -->
        <div style="
          background-color: #B500B2;
          padding: 24px 32px;
        ">
          <h1 style="
            margin: 0;
            color: #ffffff;
            font-size: 20px;
            font-weight: 700;
            letter-spacing: -0.3px;
          ">Kiswa Health Centre</h1>
          <p style="margin: 4px 0 0; color: rgba(255,255,255,0.8); font-size: 13px;">
            Maternal Care Support · Nakawa Division, Kampala
          </p>
        </div>

        <!-- Body content -->
        <div style="padding: 32px;">
          <p style="font-size: 16px; color: #0f0a1a; margin: 0 0 16px;">
            Hello <strong>${motherName}</strong>,
          </p>
          <p style="font-size: 14px; color: #3d3450; line-height: 1.6; margin: 0 0 20px;">
            This is a friendly reminder that your upcoming
            <strong style="color: #B500B2;">Antenatal Care Visit #${visitNumber}</strong>
            is scheduled for:
          </p>

          <!-- Date highlight block __Lizz -->
          <div style="
            background-color: #f5e8ff;
            border-left: 4px solid #B500B2;
            border-radius: 0 8px 8px 0;
            padding: 16px 20px;
            margin: 0 0 24px;
            font-size: 16px;
            color: #0f0a1a;
          ">
            <span style="color: #6b6480; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px;">
              Scheduled Date
            </span><br />
            <strong style="font-size: 18px; color: #B500B2;">${dateString}</strong>
          </div>

          <p style="font-size: 14px; color: #3d3450; line-height: 1.6; margin: 0 0 24px;">
            Regular ANC visits are essential to monitor your health and ensure your baby grows strong.
            If you cannot make this date, please visit the health centre to reschedule.
          </p>

          <!-- CTA button __Lizz -->
          <div style="text-align: center; margin: 0 0 32px;">
            <a style="
              display: inline-block;
              background-color: #B500B2;
              color: #ffffff;
              font-size: 14px;
              font-weight: 600;
              text-decoration: none;
              padding: 12px 28px;
              border-radius: 8px;
            ">
              We look forward to seeing you
            </a>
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
  }

  return transporter.sendMail(mailOptions)
}
