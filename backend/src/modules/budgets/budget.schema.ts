
import { z } from 'zod'

export const budgetSchema = z.object({
  category: z.string().trim().min(1).max(50),
  limit: z.number().positive(),
})

export type BudgetInput = z.infer<typeof budgetSchema>
