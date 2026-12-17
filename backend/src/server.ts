
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import transactionRoutes from './modules/transactions/transaction.routes.js'
import budgetRoutes from './modules/budgets/budget.routes.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors({
  origin: 'http://localhost:5173',
}))

app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Finora backend is running!',
    timestamp: new Date().toISOString(),
  })
})

app.use('/api/transactions', transactionRoutes)
app.use('/api/budgets', budgetRoutes)

app.listen(PORT, () => {
  console.log(`Finora backend running on http://localhost:${PORT}`)
})
