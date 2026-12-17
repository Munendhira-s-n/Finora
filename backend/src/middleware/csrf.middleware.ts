
import { doubleCsrf } from 'csrf-csrf'

const csrfSecret = process.env.CSRF_SECRET

if (!csrfSecret) {
  throw new Error('CSRF_SECRET is not configured')
}

export const {
  generateCsrfToken,
  doubleCsrfProtection,
} = doubleCsrf({
  getSecret: () => csrfSecret,

  getSessionIdentifier: (req) =>
    `${req.ip}:${req.get('user-agent') ?? ''}`,

  cookieName: 'finora_csrf',

  cookieOptions: {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  },

  ignoredMethods: ['GET', 'HEAD', 'OPTIONS'],

  getCsrfTokenFromRequest: (req) =>
    req.headers['x-csrf-token'],
})
