import { registerUser } from "../services/auth.service.js"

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
                message: 'All fields are required'
            })
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

        if(!emailPattern.test(email.trim())) {
            return res.status(400).json({
                message: 'Invalid email address'
            })
        }

        if(Buffer.byteLength(password, 'utf8') > 72) {
            return res.status(400).json({
                message: 'Password must not exceed 72 bytes'
            })
        }

        const user = await registerUser({
            name,
            email,
            password
        })

        return res.status(201).json({
            message: 'Registration successful',
            user
        })
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(409).json({
                message: 'Email already exists'
            })
        }

        console.log('Registration error:', error)

        return res.status(500).json({
            message: 'Internal Server Error'
        })
    }
}