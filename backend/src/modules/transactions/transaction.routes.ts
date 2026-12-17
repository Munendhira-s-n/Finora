
import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.middleware.js'
import {
  getTransactions,
  getTransaction,
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from './transaction.controller.js'

const router = Router()

router.use(requireAuth)

router.get('/', getTransactions)
router.get('/:id', getTransaction)
router.post('/', createTransaction)
router.put('/:id', updateTransaction)
router.delete('/:id', deleteTransaction)

export default router
