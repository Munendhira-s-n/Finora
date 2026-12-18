
const API_BASE_URL = import.meta.env.PROD
  ? '/api'
  : import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

export type AuthUser = {
  id: number
  name: string
  email: string
}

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

let csrfToken: string | null = null

async function getCsrfToken(): Promise<string> {
  if (csrfToken !== null) {
    return csrfToken
  }

  const response = await fetch(`${API_BASE_URL}/auth/csrf-token`, {
    method: 'GET',
    credentials: 'include',
  })

  const result = await response.json()

  if (!response.ok || !result.success || !result.data?.csrfToken) {
    throw new Error('Unable to obtain CSRF security token.')
  }

  const token: string = result.data.csrfToken
  csrfToken = token

  return token
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase()
  const safeMethods = ['GET', 'HEAD', 'OPTIONS']

  const headers = new Headers(options.headers)

  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  if (!safeMethods.includes(method)) {
    const token = await getCsrfToken()
    headers.set('x-csrf-token', token)
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    method,
    credentials: 'include',
    headers,
  })

  const result = await response.json()

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'API request failed')
  }

  return result.data as T
}

export const authApi = {
  register: (data: {
    name: string
    email: string
    password: string
  }) =>
    request<{ user: AuthUser }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  login: (data: {
    email: string
    password: string
  }) =>
    request<{ user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getMe: () =>
    request<{ user: AuthUser }>('/auth/me'),

  logout: async () => {
    const result = await request<void>('/auth/logout', {
      method: 'POST',
    })

    csrfToken = null

    return result
  },

  deleteAccount: async (password: string) => {
    const result = await request<void>('/auth/account', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    })

    csrfToken = null

    return result
  },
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
