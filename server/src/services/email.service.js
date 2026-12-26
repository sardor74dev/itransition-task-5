import nodemailer from 'nodemailer'

let transporter

function getTransporter() {
    if (!transporter) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT),
            secure: process.env.SMTP_SECURE === 'true',
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS
            }
        })
    }
    return transporter
}

export async function sendVerificationEmail(email, token) {
    const verificationUrl = new URL(
        '/api/auth/verify-email',
        process.env.API_URL
    )

    verificationUrl.searchParams.set('token', token)

    return getTransporter().sendMail({
        from: `"User Management" <${process.env.SMTP_USER}>`,
        to: email,
        subject: 'Verify your email address',
        text: `Please verify your email address: ${verificationUrl}`,
        html: `
          <h2>Verify your email address</h2>

          <p>Thank you for registering.</p>

          <p>Please click the link below to verify your email address.</p>

          <p>
              <a href="${verificationUrl}">Verify email</a>
          </p>

          <p>If you did not register, please ignore this email.</p>  
        `
    })
}