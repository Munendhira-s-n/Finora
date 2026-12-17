
import { Router } from 'express'
import { requireAuth } from '../../middleware/auth.middleware.js'
import {
  getBudgets,
  getBudget,
  createBudget,
  updateBudget,
  deleteBudget,
} from './budget.controller.js'

const router = Router()

router.use(requireAuth)

router.get('/', getBudgets)
router.get('/:id', getBudget)
router.post('/', createBudget)
router.put('/:id', updateBudget)
router.delete('/:id', deleteBudget)

export default router
