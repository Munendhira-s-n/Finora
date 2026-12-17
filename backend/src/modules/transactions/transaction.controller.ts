
import type { Response } from 'express'
import { prisma } from '../../lib/prisma.js'
import type { AuthRequest } from '../../middleware/auth.middleware.js'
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

export async function getTransactions(req: AuthRequest, res: Response) {
  try {
    const transactions = await prisma.transaction.findMany({
      where: { userId: req.userId! },
      orderBy: { date: 'desc' },
    })

    return res.json({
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

export async function getTransaction(req: AuthRequest, res: Response) {
  const id = parseId(req.params.id)

  if (id === null) {
    return res.status(400).json({ success: false, message: 'Invalid transaction ID' })
  }

  try {
    const transaction = await prisma.transaction.findFirst({
      where: { id, userId: req.userId! },
    })

    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found' })
    }

    return res.json({ success: true, data: serializeTransaction(transaction) })
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to fetch transaction' })
  }
}

export async function createTransaction(req: AuthRequest, res: Response) {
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
        userId: req.userId!,
        date: new Date(`${result.data.date}T00:00:00.000Z`),
      },
    })

    return res.status(201).json({
      success: true,
      message: 'Transaction created successfully',
      data: serializeTransaction(transaction),
    })
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to create transaction' })
  }
}

export async function updateTransaction(req: AuthRequest, res: Response) {
  const id = parseId(req.params.id)
  if (id === null) {
    return res.status(400).json({ success: false, message: 'Invalid transaction ID' })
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
    const updated = await prisma.transaction.updateMany({
      where: { id, userId: req.userId! },
      data: {
        ...result.data,
        date: new Date(`${result.data.date}T00:00:00.000Z`),
      },
    })

    if (updated.count === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found' })
    }

    const transaction = await prisma.transaction.findFirst({
      where: { id, userId: req.userId! },
    })

    return res.json({
      success: true,
      message: 'Transaction updated successfully',
      data: serializeTransaction(transaction!),
    })
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to update transaction' })
  }
}

export async function deleteTransaction(req: AuthRequest, res: Response) {
  const id = parseId(req.params.id)
  if (id === null) {
    return res.status(400).json({ success: false, message: 'Invalid transaction ID' })
  }

  try {
    const deleted = await prisma.transaction.deleteMany({
      where: { id, userId: req.userId! },
    })

    if (deleted.count === 0) {
      return res.status(404).json({ success: false, message: 'Transaction not found' })
    }

    return res.json({ success: true, message: 'Transaction deleted successfully' })
  } catch {
    return res.status(500).json({ success: false, message: 'Failed to delete transaction' })
  }
}
