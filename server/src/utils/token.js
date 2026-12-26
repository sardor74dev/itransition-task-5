import { randomBytes, createHash } from 'node:crypto'

export function generateVerificationToken() {
    return randomBytes(32).toString('hex')
}

export function hashVerificationToken(token) {
    return createHash('sha256').update(token).digest('hex')
}