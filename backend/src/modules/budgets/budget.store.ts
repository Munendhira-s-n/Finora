
import type { BudgetInput } from './budget.schema.js'

export type Budget = BudgetInput & {
  id: number
}

let nextId = 1

const budgets: Budget[] = []

export const budgetStore = {
  getAll(): Budget[] {
    return budgets
  },

  getById(id: number): Budget | undefined {
    return budgets.find((budget) => budget.id === id)
  },

  create(data: BudgetInput): Budget {
    const budget: Budget = {
      id: nextId++,
      ...data,
    }

    budgets.push(budget)
    return budget
  },

  update(id: number, data: BudgetInput): Budget | undefined {
    const index = budgets.findIndex((budget) => budget.id === id)

    if (index === -1) return undefined

    budgets[index] = { id, ...data }

    return budgets[index]
  },

  delete(id: number): boolean {
    const index = budgets.findIndex((budget) => budget.id === id)

    if (index === -1) return false

    budgets.splice(index, 1)
    return true
  },
}
