
import type { Request, Response } from 'express'
import { prisma } from '../../lib/prisma.js'
import { transactionSchema } from './transaction.schema.js'

function parseId(value: string | string[] | undefined): number | null {
  if (typeof value !== 'string') return null

  const id = Number(value)

  return Number.isSafeInteger(id) && id > 0 ? id : null
}

function serializeTransaction(transaction: {
  id: number
  title: string
  category: string
  amount: { toString(): string }
  date: Date
  type: string
  createdAt: Date
  updatedAt: Date
}) {
  return {
    ...transaction,
    amount: Number(transaction.amount),
    date: transaction.date.toISOString().slice(0, 10),
  }
}

// GET all transactions
export async function getTransactions(_req: Request, res: Response) {
  try {
    const transactions = await prisma.transaction.findMany({
      orderBy: { date: 'desc' },
    })

    return res.status(200).json({
      success: true,
      data: transactions.map(serializeTransaction),
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transactions',
    })
  }
}

// GET transaction by ID
export async function getTransaction(req: Request, res: Response) {
  const id = parseId(req.params.id)

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction ID',
    })
  }

  try {
    const transaction = await prisma.transaction.findUnique({
      where: { id },
    })

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaction not found',
      })
    }

    return res.status(200).json({
      success: true,
      data: serializeTransaction(transaction),
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch transaction',
    })
  }
}

// POST create transaction
export async function createTransaction(req: Request, res: Response) {
  const result = transactionSchema.safeParse(req.body)

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction data',
      errors: result.error.issues,
    })
  }

  try {
    const transaction = await prisma.transaction.create({
      data: {
        ...result.data,
        date: new Date(`${result.data.date}T00:00:00.000Z`),
      },
    })

    return res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: serializeTransaction(transaction),
    })
  } catch {
    return res.status(500).json({
      success: false,
      message: 'Failed to create transaction',
    })
  }
}

// PUT update transaction
export async function updateTransaction(req: Request, res: Response) {
  const id = parseId(req.params.id)

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction ID',
    })
  }

  const result = transactionSchema.safeParse(req.body)

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction data',
      errors: result.error.issues,
    })
  }

  try {
    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        ...result.data,
        date: new Date(`${result.data.date}T00:00:00.000Z`),
      },
    })

    return res.status(200).json({
      success: true,
      message: 'Transaction updated successfully',
      data: serializeTransaction(transaction),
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
        message: 'Transaction not found',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to update transaction',
    })
  }
}

// DELETE transaction
export async function deleteTransaction(req: Request, res: Response) {
  const id = parseId(req.params.id)

  if (id === null) {
    return res.status(400).json({
      success: false,
      message: 'Invalid transaction ID',
    })
  }

  try {
    await prisma.transaction.delete({
      where: { id },
    })

    return res.status(200).json({
      success: true,
      message: 'Transaction deleted successfully',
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
        message: 'Transaction not found',
      })
    }

    return res.status(500).json({
      success: false,
      message: 'Failed to delete transaction',
    })
  }
}
