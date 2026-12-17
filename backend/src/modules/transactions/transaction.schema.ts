
import { z } from 'zod'

export const transactionSchema = z.object({
  title: z.string().trim().min(1).max(100),
  category: z.string().trim().min(1).max(50),
  amount: z.number().positive(),
  date: z.iso.date(),
  type: z.enum(['income', 'expense']),
})

export type TransactionInput = z.infer<typeof transactionSchema>
