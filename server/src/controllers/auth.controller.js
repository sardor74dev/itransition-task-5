import { registerUser, loginUser, verifyEmail } from "../services/auth.service.js"
import { sendVerificationEmail } from "../services/email.service.js"

export async function register(req, res) {
    try {
        const { name, email, password } = req.body ?? {}
        if (
            typeof name !== 'string' ||
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !name.trim() ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                code: 'REQUIRED_FIELDS',
                message: 'All fields are required'
            })
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if(!emailPattern.test(email.trim())) {
            return res.status(400).json({
                code: 'INVALID_EMAIL',
                message: 'Invalid email address'
            })
        }

        if(Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                code: 'PASSWORD_TOO_LONG',
                message: 'Password must not exceed 72 bytes'
            })
        }

        const { user, verificationToken } = await registerUser({
            name,
            email,
            password
        })

        sendVerificationEmail(user.email, verificationToken).catch((error) => {
            console.error('Verification email error:', error.code || 'UNKNOWN' )
        })

        return res.status(201).json({
            message: 'Registration successful',
            user
        })
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({
                code: 'EMAIL_ALREADY_EXISTS',
                message: 'Email already exists'
            })
        }

        console.log('Registration error:', error)

        return res.status(500).json({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal Server Error'
        })
    }
}

export async function login(req, res) {
    try {
        const { email, password } = req.body ?? {}
        if (
            typeof email !== 'string' ||
            typeof password !== 'string' ||
            !email.trim() ||
            !password ||
            Buffer.byteLength(password, 'utf8') > 72
        ) {
            return res.status(400).json({
                code: 'INVALID_LOGIN_DATA',
                message: 'Invalid email or password'
            })
        }

        const result = await loginUser({ email, password })

        if (result.error === 'INVALID_CREDENTIALS') {
            return res.status(401).json({
                code: 'INVALID_LOGIN_DATA',
                message: 'Invalid email or password'
            })
        }

        if (result.error === 'USER_BLOCKED') {
            return res.status(403).json({
                code: 'USER_BLOCKED',
                message: 'Your account is blocked'
            })
        }

        await new Promise((resolve, reject) => {
            req.session.regenerate((error) => {
                if (error) return reject(error)
                resolve()
            })
        })

        req.session.userId = result.user.id

        await new Promise((resolve, reject) => {
            req.session.save((error) => {
                if (error) return reject(error)
                resolve()
            })
        })

        return res.status(200).json({
            message: 'Login successful',
            user: result.user
        })
    } catch (error) {
        console.log('Login error:', error)
        return res.status(500).json({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error'
        })
    }
}

export function logout(req, res) {
    req.session.destroy((error) => {
        if (error) {
            console.error('Logout error:', error)
            return res.status(500).json({
                code: 'INTERNAL_SERVER_ERROR',
                message: 'Internal server error'
            })
        }

        res.clearCookie('sid', { path: '/' })
        return res.status(200).json({
            message: 'Logout successful'
        })
    })
}

export function me(req, res) {
    return res.status(200).json({
        user: req.user
    })
}

export async function verify(req, res) {
    try {
        const { token } = req.body ?? {}

        if (
            typeof token !== 'string' ||
            !/^[a-f0-9]{64}$/.test(token)
        ) {
            return res.status(400).json({
                code: 'INVALID_VERIFICATION_TOKEN',
                message: 'Invalid verification token'
            })
        }

        const result = await verifyEmail(token)

        if (result.error) {
            return res.status(400).json({
                code: 'INVALID_VERIFICATION_TOKEN',
                message: 'Verification link is invalid or expired'
            })
        }

        return res.status(200).json({
            message: 'Email verified successfully'
        })
    } catch (error) {
        console.log('Email verification error:', error)
        return res.status(500).json({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error'
        })
    }
}