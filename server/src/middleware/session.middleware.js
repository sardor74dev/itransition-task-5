import session from 'express-session'
import connectPgSimple from 'connect-pg-simple'

const PgSession = connectPgSimple(session)

export function createSessionMiddleware() {
    const isProduction = process.env.NODE_ENV === 'production'
    if(!process.env.SESSION_SECRET) {
        throw new Error('SESSION_SECRET is required')
    }

    return session({
        store: new PgSession({
            conString: process.env.DATABASE_URL,
            tableName: 'sessions',
            createTableIfMissing: false
        }),

        name: 'sid',
        secret: process.env.SESSION_SECRET,
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? 'none' : 'lax',
            maxAge: 24*60*60*1000
        }
    })
}