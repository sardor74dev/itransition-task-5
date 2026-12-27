const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS'])

export function requireTrustedOrigin(req, res, next) {
    if (safeMethods.has(req.method)) {
        return next()
    }

    const origin = req.get('origin')
    const trustedOrigin = process.env.CLIENT_URL

    if (!trustedOrigin || origin !== trustedOrigin) {
        return res.status(403).json({
            code: 'UNTRUSTED_ORIGIN',
            message: 'Request origin is not allowed',
        })
    }

    next()
}