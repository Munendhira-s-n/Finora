
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export type Transaction = {
  id: number
  title: string
  category: string
  amount: number
  date: string
  type: 'income' | 'expense'
}

export type Budget = {
  id: number
  category: string
  limit: number
  spent: number
  remaining: number
  percentage: number
  status: 'within_limit' | 'warning' | 'exceeded'
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'API request failed')
  }

  return result.data as T
}

export const transactionApi = {
  getAll: () =>
    request<Transaction[]>('/transactions'),

  create: (data: Omit<Transaction, 'id'>) =>
    request<Transaction>('/transactions', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Omit<Transaction, 'id'>) =>
    request<Transaction>(`/transactions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<void>(`/transactions/${id}`, {
      method: 'DELETE',
    }),
}

export const budgetApi = {
  getAll: () =>
    request<Budget[]>('/budgets'),

  create: (data: Pick<Budget, 'category' | 'limit'>) =>
    request<Budget>('/budgets', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Pick<Budget, 'category' | 'limit'>) =>
    request<Budget>(`/budgets/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<void>(`/budgets/${id}`, {
      method: 'DELETE',
    }),
}
