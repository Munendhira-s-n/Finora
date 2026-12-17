
import type { Request, Response } from 'express'
import { prisma } from '../../lib/prisma.js'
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
  category: string
  limit: { toString(): string }
  createdAt: Date
  updatedAt: Date
}) {
  const { start, end } = getCurrentMonthRange()

  const result = await prisma.transaction.aggregate({
    where: {
      type: 'expense',
      category: budget.category,
      date: {
        gte: start,
        lt: end,
      },
    },
    _sum: {
      amount: true,
    },
  })

  const limit = Number(budget.limit)
  const spent = Number(result._sum.amount ?? 0)
  const remaining = limit - spent
  const percentage = (spent / limit) * 100

  return {
    ...budget,
    limit,
    spent,
    remaining,
    percentage: Math.round(percentage * 100) / 100,
    status: spent > limit
      ? 'exceeded'
      : spent >= limit * 0.8
        ? 'warning'
        : 'within_limit',
  }
}

// GET all budgets
export async function getBudgets(_req: Request, res: Response) {
  try {
    const budgets = await prisma.budget.findMany({
      orderBy: { category: 'asc' },
    })

    const data = await Promise.all(
      budgets.map(getBudgetDetails),
    )

    return res.status(200).json({
      success: true,
      data,
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch budgets',
    })
  }
}

// GET budget by ID
export async function getBudget(req: Request, res: Response) {
  const id = parseId(req.params.id)

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid budget ID',
    })
  }

  try {
    const budget = await prisma.budget.findUnique({
      where: { id },
    })

    if (!budget) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      })
    }

    return res.status(200).json({
      success: true,
      data: await getBudgetDetails(budget),
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch budget',
    })
  }
}

// POST create budget
export async function createBudget(req: Request, res: Response) {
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
      data: result.data,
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

    return res.status(500).json({
      success: false,
      message: 'Failed to create budget',
    })
  }
}

// PUT update budget
export async function updateBudget(req: Request, res: Response) {
  const id = parseId(req.params.id)

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid budget ID',
    })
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
    const budget = await prisma.budget.update({
      where: { id },
      data: result.data,
    })

    return res.status(200).json({
      success: true,
      message: 'Budget updated successfully',
      data: await getBudgetDetails(budget),
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2025'
    ) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      })
    }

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

    return res.status(500).json({
      success: false,
      message: 'Failed to update budget',
    })
  }
}

// DELETE budget
export async function deleteBudget(req: Request, res: Response) {
  const id = parseId(req.params.id)

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid budget ID',
    })
  }

  try {
    await prisma.budget.delete({
      where: { id },
    })

    return res.status(200).json({
      success: true,
      message: 'Budget deleted successfully',
    })
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'P2025'
    ) {
      return res.status(404).json({
        success: false,
        message: 'Budget not found',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete budget',
    })
  }
}
