
import type { TransactionInput } from './transaction.schema.js'

export type Transaction = TransactionInput & {
  id: number
}

let nextId = 1

const transactions: Transaction[] = []

export const transactionStore = {
  getAll(): Transaction[] {
    return transactions
  },

  getById(id: number): Transaction | undefined {
    return transactions.find((transaction) => transaction.id === id)
  },

  create(data: TransactionInput): Transaction {
    const transaction: Transaction = {
      id: nextId++,
      ...data,
    }

    transactions.push(transaction)
    return transaction
  },

  update(
    id: number,
    data: TransactionInput,
  ): Transaction | undefined {
    const index = transactions.findIndex(
      (transaction) => transaction.id === id,
    )

    if (index === -1) return undefined

    transactions[index] = { id, ...data }

    return transactions[index]
  },

  delete(id: number): boolean {
    const index = transactions.findIndex(
      (transaction) => transaction.id === id,
    )

    if (index === -1) return false

    transactions.splice(index, 1)
    return true
  },
}
