import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import dotenv from 'dotenv'
import prisma from './utils/prisma.js'
import authRoutes from './routes/auth.routes.js'
import userRoutes from './routes/user.routes.js'
import { createSessionMiddleware } from './middleware/session.middleware.js'
import { requireTrustedOrigin } from './middleware/csrf.middleware.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000

if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1)
}

app.use(helmet())

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}))

app.use(requireTrustedOrigin)

app.use(express.json())
app.use(createSessionMiddleware())
app.use('/api/auth', authRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Task #5 API is running'
  })
})

async function startServer() {
  try {
    await prisma.$connect()

    console.log('Database connected successfully')

    app.listen(PORT, () => {
      console.log(`Server is running on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
}

startServer()