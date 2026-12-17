
import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

import { prisma } from '../lib/prisma.js'

export interface AuthRequest extends Request {
  userId?: number
}

export async function requireAuth(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const token = req.cookies?.finora_token

  if (!token || typeof token !== 'string') {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    })
  }

  const secret = process.env.JWT_SECRET

  if (!secret) {
    console.error('JWT_SECRET is not configured.')

    return res.status(500).json({
      success: false,
      message: 'Authentication service is not configured.',
    })
  }

  let payload: jwt.JwtPayload

  try {
    const verified = jwt.verify(token, secret, {
      algorithms: ['HS256'],
    })

    if (typeof verified === 'string') {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      })
    }

    payload = verified
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    })
  }

  const userId = payload.userId
  const tokenVersion = payload.tokenVersion

  if (
    !Number.isSafeInteger(userId) ||
    (userId as number) <= 0 ||
    !Number.isSafeInteger(tokenVersion) ||
    (tokenVersion as number) < 0
  ) {
    return res.status(401).json({
      success: false,
      message: 'Invalid authentication token.',
    })
  }

  try {
    const user = await prisma.user.findUnique({
      where: {
        id: userId as number,
      },
      select: {
        tokenVersion: true,
      },
    })

    if (!user || user.tokenVersion !== tokenVersion) {
      return res.status(401).json({
        success: false,
        message: 'Your session is no longer valid. Please log in again.',
      })
    }

    req.userId = userId as number

    return next()
  } catch (error) {
    console.error('Authentication verification error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to verify your session.',
    })
  }
}
