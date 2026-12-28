import { google } from 'googleapis'
import nodemailer from 'nodemailer'

function getGmailClient() {
    const oauth2Client = new google.auth.OAuth2(
        process.env.GMAIL_CLIENT_ID,
        process.env.GMAIL_CLIENT_SECRET,
        'https://developers.google.com/oauthplayground',
    )

    oauth2Client.setCredentials({
        refresh_token: process.env.GMAIL_REFRESH_TOKEN,
    })

    return google.gmail({
        version: 'v1',
        auth: oauth2Client,
    })
}

const mailComposer = nodemailer.createTransport({
    streamTransport: true,
    buffer: true,
})

export async function sendVerificationEmail(email, token) {
    const verificationUrl = new URL(
        '/verify-email',
        process.env.CLIENT_URL,
    )

    verificationUrl.searchParams.set('token', token)

    const message = await mailComposer.sendMail({
        from: `"User Management" <${process.env.GMAIL_USER}>`,
        to: email,
        subject: 'Verify your email address',

        text: `Please verify your email address: ${verificationUrl}`,

        html: `
            <h2>Verify your email address</h2>
            <p>Thank you for registering.</p>
            <p>Please click the link below to verify your email address.</p>
            <p><a href="${verificationUrl}">Verify email</a></p>
            <p>If you did not register, please ignore this email.</p>
        `,
    })

    const gmail = getGmailClient()

    return gmail.users.messages.send({
        userId: 'me',
        requestBody: {
        raw: message.message.toString('base64url'),
        },
    })
}