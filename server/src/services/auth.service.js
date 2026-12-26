import bcrypt, { hash } from 'bcrypt'
import prisma from '../utils/prisma.js'
import { generateVerificationToken, hashVerificationToken } from '../utils/token.js'

export async function registerUser({ name, email, password }) {
    const passwordHash = await bcrypt.hash(password, 12)

    const verificationToken = generateVerificationToken()

    const verificationTokenHash = hashVerificationToken(verificationToken)

    const verificationTokenExpires = new Date(
        Date.now() + 24*60*60*100
    )

    const user = await prisma.user.create({
        data: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            passwordHash,
            verificationTokenHash,
            verificationTokenExpires
        },
        select: {
            id: true,
            name: true,
            email: true,
            status: true,
            createdAt: true,
        }
    })
    return { user, verificationToken }    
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

export async function verifyEmail(token) {
    const tokenHash = hashVerificationToken(token)
    const now = new Date()
    
    const result = await prisma.$transaction(async (tx) => {
        const verified = await tx.user.updateMany({
            where: {
                verificationTokenHash: tokenHash,
                verificationTokenExpires: {
                    gt: now
                },
                status: 'UNVERIFIED',
            },
            data: {
                status: 'ACTIVE',
                verificationTokenHash: null,
                verificationTokenExpires: null
            }
        })

        if (verified.count > 0) {
            return {
                success: true
            }
        }

        const unchanged = await tx.user.updateMany({
            where: {
                verificationTokenHash: tokenHash,
                verificationTokenExpires: {
                    gt: now
                },
                status: {
                    in: ['BLOCKED', 'ACTIVE']
                }
            },
            data: {
                verificationTokenHash: null,
                verificationTokenExpires: null
            }
        })

        if (unchanged.count > 0) {
            return {
                success: true
            }
        }

        return {
            error: 'INVALID_VERIFICATION_TOKEN'
        }
    })
    return result
}