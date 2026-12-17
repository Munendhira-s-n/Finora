
import type { Response } from 'express'
import { prisma } from '../../lib/prisma.js'
import type { AuthRequest } from '../../middleware/auth.middleware.js'
import { budgetSchema } from './budget.schema.js'

function parseId(value: string | string[] | undefined): number | null {
  if (typeof value !== 'string') return null
  const id = Number(value)
  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function getCurrentMonthRange() {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()

  return {
    start: new Date(Date.UTC(year, month, 1)),
    end: new Date(Date.UTC(year, month + 1, 1)),
  }
}

async function getBudgetDetails(budget: {
  id: number
  userId: number
  category: string
  limit: { toString(): string }
  createdAt: Date
  updatedAt: Date
}) {
  const { start, end } = getCurrentMonthRange()

  const result = await prisma.transaction.aggregate({
    where: {
      userId: budget.userId,
      type: 'expense',
      category: budget.category,
      date: { gte: start, lt: end },
    },
    _sum: { amount: true },
  })

  const limit = Number(budget.limit)
  const spent = Number(result._sum.amount ?? 0)
  const remaining = limit - spent

  return {
    id: budget.id,
    category: budget.category,
    limit,
    spent,
    remaining,
    percentage: limit > 0 ? Math.round((spent / limit) * 10000) / 100 : 0,
    status: spent > limit
      ? 'exceeded'
      : spent >= limit * 0.8
        ? 'warning'
        : 'within_limit',
  }
}

export async function getBudgets(req: AuthRequest, res: Response) {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.userId! },
      orderBy: { category: 'asc' },
    })

    const data = await Promise.all(budgets.map(getBudgetDetails))
    return res.json({ success: true, data })
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch budgets' })
  }
}

export async function getBudget(req: AuthRequest, res: Response) {
  const id = parseId(req.params.id)
  if (id === null) {
    return res.status(400).json({ success: false, message: 'Invalid budget ID' })
  }

  try {
    const budget = await prisma.budget.findFirst({
      where: { id, userId: req.userId! },
    })

    if (!budget) {
      return res.status(404).json({ success: false, message: 'Budget not found' })
    }

    return res.json({ success: true, data: await getBudgetDetails(budget) })
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch budget' })
  }
}

export async function createBudget(req: AuthRequest, res: Response) {
  const result = budgetSchema.safeParse(req.body)

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid budget data',
      errors: result.error.issues,
    })
  }

  try {
    const budget = await prisma.budget.create({
      data: { ...result.data, userId: req.userId! },
    })

    return res.status(201).json({
      success: true,
      message: 'Budget created successfully',
      data: await getBudgetDetails(budget),
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return res.status(409).json({
        success: false,
        message: 'A budget already exists for this category',
      })
    }

    return res.status(500).json({ success: false, message: 'Failed to create budget' })
  }
}

export async function updateBudget(req: AuthRequest, res: Response) {
  const id = parseId(req.params.id)
  if (id === null) {
    return res.status(400).json({ success: false, message: 'Invalid budget ID' })
  }

  const result = budgetSchema.safeParse(req.body)
  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid budget data',
      errors: result.error.issues,
    })
  }

  try {
    const updated = await prisma.budget.updateMany({
      where: { id, userId: req.userId! },
      data: result.data,
    })

    if (updated.count === 0) {
      return res.status(404).json({ success: false, message: 'Budget not found' })
    }

    const budget = await prisma.budget.findFirst({
      where: { id, userId: req.userId! },
    })

    return res.json({
      success: true,
      message: 'Budget updated successfully',
      data: await getBudgetDetails(budget!),
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2002'
    ) {
      return res.status(409).json({
        success: false,
        message: 'A budget already exists for this category',
      })
    }

    return res.status(500).json({ success: false, message: 'Failed to update budget' })
  }
}

export async function deleteBudget(req: AuthRequest, res: Response) {
  const id = parseId(req.params.id)
  if (id === null) {
    return res.status(400).json({ success: false, message: 'Invalid budget ID' })
  }

  try {
    const deleted = await prisma.budget.deleteMany({
      where: { id, userId: req.userId! },
    })

    if (deleted.count === 0) {
      return res.status(404).json({ success: false, message: 'Budget not found' })
    }

    return res.json({ success: true, message: 'Budget deleted successfully' })
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete budget' })
  }
}
