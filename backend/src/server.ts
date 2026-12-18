
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import cookieParser from 'cookie-parser'
import { rateLimit } from 'express-rate-limit'

dotenv.config()

import authRoutes from './modules/auth/auth.routes.js'
import transactionRoutes from './modules/transactions/transaction.routes.js'
import budgetRoutes from './modules/budgets/budget.routes.js'
import { doubleCsrfProtection } from './middleware/csrf.middleware.js'

const app = express()

// Trust Render's reverse proxy for accurate client IP detection.
app.set('trust proxy', 1)

const PORT = process.env.PORT || 5000

app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))

app.use(express.json({ limit: '10kb' }))
app.use(cookieParser())

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many authentication attempts. Try again later.',
  },
})

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Finora backend is running!',
    timestamp: new Date().toISOString(),
  })
})

// CSRF protection must run before all API routes.
app.use('/api', doubleCsrfProtection)

app.use('/api/auth/register', authLimiter)
app.use('/api/auth/login', authLimiter)
app.use('/api/auth', authRoutes)

app.use('/api/transactions', transactionRoutes)
app.use('/api/budgets', budgetRoutes)

app.listen(PORT, () => {
  console.log(`Finora backend running on http://localhost:${PORT}`)
})
