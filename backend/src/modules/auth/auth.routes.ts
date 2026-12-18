
import { Router } from 'express'

import {
  register,
  login,
  logout,
  getMe,
  deleteAccount,
} from './auth.controller.js'

import { requireAuth } from '../../middleware/auth.middleware.js'
import { generateCsrfToken } from '../../middleware/csrf.middleware.js'

const router = Router()

router.get('/csrf-token', (req, res) => {
  const csrfToken = generateCsrfToken(req, res)

  return res.status(200).json({
    success: true,
    data: { csrfToken },
  })
})

router.post('/register', register)
router.post('/login', login)
router.post('/logout', requireAuth, logout)
router.get('/me', requireAuth, getMe)
router.delete('/account', requireAuth, deleteAccount)

export default router
