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