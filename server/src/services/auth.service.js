import bcrypt from 'bcrypt'
import prisma from '../utils/prisma.js'

export async function registerUser({ name, email, password }) {
    const passwordHash = await bcrypt.hash(password, 12)
    const user = await prisma.user.create({
        data: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passwordHash
        },
        select: {
            id: true,
            name: true,
            email: true,
            status: true,
            createdAt: true,
        }
    })
    return user    
}

export async function loginUser({ email, password }) {
    const user = await prisma.user.findUnique({
        where: {
            email: email.trim().toLowerCase()
        }
    })

    if (!user) {
        return {
            error: 'INVALID_CREDENTIALS'
        }
    }

    const isPasswordValid = await bcrypt.compare(
        password,
        user.passwordHash
    )

    if (!isPasswordValid) {
        return {
            error: 'INVALID_CREDENTIALS'
        }
    }

    if (user.status === 'BLOCKED') {
        return {
            error: 'USER_BLOCKED'
        }
    }

    const updateUser = await prisma.user.update({
        where: {
            id: user.id
        },
        data: {
            lastLogin: new Date()
        },
        select: {
            id: true,
            name: true,
            email: true,
            status: true,
            lastLogin: true,
        }
    })
    return {
        user: updateUser
    }
}