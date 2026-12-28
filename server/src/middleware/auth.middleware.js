import prisma from "../utils/prisma.js"

export async function requireAuth(req, res, next) {
    try {
        const userId = req.session?.userId
        if (!userId) {
            return res.status(401).json({
                code: 'AUTH_REQUIRED',
                message: 'Authentication required'
            })
        }

        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                name: true,
                email: true,
                status: true,
                lastLogin: true,
            }
        })

        if (!user || user.status === 'BLOCKED') {
            await new Promise((resolve, reject) => {
                req.session.destroy((error) => {
                    if (error) return reject(error)
                    resolve()
                })
            })

            res.clearCookie('sid', { path: '/' })

            return res.status(401).json({
                code: !user ? 'ACCOUNT_DELETED' : 'ACCOUNT_BLOCKED',
                message: !user
                    ? 'Your account has been deleted'
                    : 'Your account has been blocked',
            })
        }

        req.user = user
        next()
    } catch (error) {
        console.error('Authentication error:', error)
        return res.status(500).json({
            code: 'INTERNAL_SERVER_ERROR',
            message: 'Internal server error'
        })
    }
}