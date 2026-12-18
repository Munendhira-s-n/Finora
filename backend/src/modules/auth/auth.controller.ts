
import type { Request, Response } from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

import { prisma } from '../../lib/prisma.js'
import type { AuthRequest } from '../../middleware/auth.middleware.js'
import { registerSchema, loginSchema } from './auth.schema.js'
import { deleteAccountSchema } from './auth.schema.js'

const COOKIE_NAME = 'finora_token'
const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000

function cookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: COOKIE_MAX_AGE,
  }
}

function clearCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
  }
}

function createToken(userId: number, tokenVersion: number) {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error('JWT_SECRET is not configured')
  }

  return jwt.sign(
    { userId, tokenVersion },
    secret,
    {
      algorithm: 'HS256',
      expiresIn: '7d',
    },
  )
}

function publicUser(user: {
  id: number
  name: string
  email: string
}) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
  }
}

function isDuplicateEmailError(error: unknown) {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'P2002'
  )
}

export async function register(req: Request, res: Response) {
  const parsed = registerSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid registration details.',
      errors: parsed.error.flatten(),
    })
  }

  try {
    const name = parsed.data.name.trim()
    const email = parsed.data.email.trim().toLowerCase()
    const passwordHash = await bcrypt.hash(parsed.data.password, 12)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        tokenVersion: true,
      },
    })

    const token = createToken(user.id, user.tokenVersion)

    res.cookie(COOKIE_NAME, token, cookieOptions())

    return res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: {
        user: publicUser(user),
      },
    })
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.',
      })
    }

    console.error('Registration error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to create your account.',
    })
  }
}

export async function login(req: Request, res: Response) {
  const parsed = loginSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid login details.',
      errors: parsed.error.flatten(),
    })
  }

  try {
    const email = parsed.data.email.trim().toLowerCase()

    const user = await prisma.user.findUnique({
      where: { email },
    })

    if (
      !user ||
      !(await bcrypt.compare(parsed.data.password, user.passwordHash))
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      })
    }

    const token = createToken(user.id, user.tokenVersion)

    res.cookie(COOKIE_NAME, token, cookieOptions())

    return res.status(200).json({
      success: true,
      message: 'Login successful.',
      data: {
        user: publicUser(user),
      },
    })
  } catch (error) {
    console.error('Login error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to log in. Please try again.',
    })
  }
}

export async function logout(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    await prisma.user.update({
      where: { id: req.userId },
      data: {
        tokenVersion: {
          increment: 1,
        },
      },
    })

    res.clearCookie(COOKIE_NAME, clearCookieOptions())

    return res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    })
  } catch (error) {
    console.error('Logout error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to complete logout. Please try again.',
    })
  }
}

export async function getMe(req: AuthRequest, res: Response) {
  try {
    if (!req.userId) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.',
      })
    }

    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        name: true,
        email: true,
      },
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found.',
      })
    }

    return res.status(200).json({
      success: true,
      data: {
        user,
      },
    })
  } catch (error) {
    console.error('Get current user error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to retrieve account details.',
    })
  }
}


export async function deleteAccount(req: AuthRequest, res: Response) {
  const parsed = deleteAccountSchema.safeParse(req.body)

  if (!parsed.success) {
    return res.status(400).json({
      success: false,
      message: 'Please provide your current password.',
    })
  }

  if (!req.userId) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: req.userId },
      select: {
        id: true,
        passwordHash: true,
      },
    })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User account not found.',
      })
    }

    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      user.passwordHash,
    )

    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect password. Account deletion cancelled.',
      })
    }

    await prisma.user.delete({
      where: { id: req.userId },
    })

    res.clearCookie(COOKIE_NAME, clearCookieOptions())

    return res.status(200).json({
      success: true,
      message: 'Your account and associated financial data have been permanently deleted.',
    })
  } catch (error) {
    console.error('Account deletion error:', error)

    return res.status(500).json({
      success: false,
      message: 'Unable to delete your account. Please try again.',
    })
  }
}
