import { useCallback, useEffect, useState } from 'react'
import { Plus, Pencil, Trash2, X, PiggyBank, AlertTriangle, RefreshCw } from 'lucide-react'
import { budgetApi, type Budget } from '../lib/api'

type BudgetTransaction = {
  id: number
  title: string
  category: string
  amount: number
  date: string
  type: 'income' | 'expense'
}

type Props = {
  // Kept for compatibility with App.tsx. Budget spending is calculated by the backend.
  transactions: BudgetTransaction[]
  isKollywood: boolean
}

const budgetCategories = [
  'Food',
  'Food & Dining',
  'Transport',
  'Housing',
  'Shopping',
  'Entertainment',
  'Health',
  'Other',
]

const formatMoney = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

const getErrorMessage = (error: unknown) => {
  if (error instanceof TypeError || (error instanceof Error && /failed to fetch|networkerror|load failed/i.test(error.message))) {
    return 'Unable to connect to the Finora server. Check that the backend is running, then try again.'
  }

  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}

const isConnectionError = (error: unknown) =>
  error instanceof TypeError ||
  (error instanceof Error && /failed to fetch|networkerror|load failed/i.test(error.message))

function BudgetManager({ isKollywood }: Props) {
  const [budgets, setBudgets] = useState<Budget[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [connectionError, setConnectionError] = useState(false)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [category, setCategory] = useState('Food')
  const [limit, setLimit] = useState('')

  const loadBudgets = useCallback(async () => {
    setIsLoading(true)
    setError('')
    setConnectionError(false)

    try {
      const data = await budgetApi.getAll()
      setBudgets(data)
    } catch (loadError) {
      setError(getErrorMessage(loadError))
      setConnectionError(isConnectionError(loadError))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadBudgets()
  }, [loadBudgets])

  const resetForm = () => {
    setCategory('Food')
    setLimit('')
    setEditingId(null)
    setShowForm(false)
  }

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const numericLimit = Number(limit)
    if (!Number.isFinite(numericLimit) || numericLimit <= 0) {
      setError('Enter a valid budget limit greater than zero.')
      setConnectionError(false)
      return
    }

    setIsSaving(true)
    setError('')
    setConnectionError(false)

    try {
      const payload = { category, limit: numericLimit }

      if (editingId !== null) {
        const updatedBudget = await budgetApi.update(editingId, payload)
        setBudgets((current) =>
          current.map((item) => item.id === editingId ? updatedBudget : item),
        )
      } else {
        const newBudget = await budgetApi.create(payload)
        setBudgets((current) => [...current, newBudget])
      }

      resetForm()
    } catch (saveError) {
      setError(getErrorMessage(saveError))
      setConnectionError(isConnectionError(saveError))
    } finally {
      setIsSaving(false)
    }
  }

  const startEdit = (budget: Budget) => {
    setCategory(budget.category)
    setLimit(String(budget.limit))
    setEditingId(budget.id)
    setShowForm(true)
    setError('')
    setConnectionError(false)
  }

  const deleteBudget = async (id: number) => {
    const confirmed = window.confirm(
      isKollywood
        ? 'Indha budget scene-ah remove pannidalaama?'
        : 'Delete this budget?',
    )

    if (!confirmed) return

    setIsSaving(true)
    setError('')
    setConnectionError(false)

    try {
      await budgetApi.delete(id)
      setBudgets((current) => current.filter((item) => item.id !== id))
      if (editingId === id) resetForm()
    } catch (deleteError) {
      setError(getErrorMessage(deleteError))
      setConnectionError(isConnectionError(deleteError))
    } finally {
      setIsSaving(false)
    }
  }

  const startAdd = () => {
    resetForm()
    setError('')
    setConnectionError(false)
    setShowForm(true)
  }

  const availableCategories = budgetCategories.filter(
    (item) => !budgets.some((budget) => budget.category === item && budget.id !== editingId),
  )

  return (
    <section className="dashboard-card budget-manager">
      <div className="section-heading">
        <div>
          <h3>{isKollywood ? 'Budget-ku Oru Limit Podu!' : 'Monthly Budgets'}</h3>
          <p>
            {isKollywood
              ? 'Selavu control-la irukkanum, boss!'
              : 'Set limits and keep your spending under control.'}
          </p>
        </div>

        <button
          className="add-transaction-btn"
          onClick={startAdd}
          disabled={isLoading || isSaving}
        >
          <Plus size={17} />
          {isKollywood ? 'Pudhu Budget Podu!' : 'Add Budget'}
        </button>
      </div>

      {error && (
        <div className="budget-alert alert-danger" role="alert">
          <AlertTriangle size={15} />
          <span>{error}</span>
          {connectionError && (
            <button
              type="button"
              className="cancel-btn"
              onClick={() => void loadBudgets()}
              disabled={isLoading || isSaving}
            >
              <RefreshCw size={14} />
              {isLoading
                ? (isKollywood ? 'Try pannrom...' : 'Retrying...')
                : (isKollywood ? 'Retry pannunga' : 'Retry')}
            </button>
          )}
        </div>
      )}

      {showForm && (
        <form className="transaction-form" onSubmit={handleSubmit}>
          <div className="form-heading">
            <h3>
              {editingId !== null
                ? isKollywood ? 'Budget-a Maathalaama?' : 'Edit Budget'
                : isKollywood ? 'Pudhu Budget Podu!' : 'Create Budget'}
            </h3>
            <button
              type="button"
              className="close-form-btn"
              onClick={resetForm}
              disabled={isSaving}
            >
              <X size={19} />
            </button>
          </div>

          <div className="form-grid">
            <label>
              Category
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                disabled={isSaving}
              >
                {budgetCategories
                  .filter((item) => availableCategories.includes(item) || item === category)
                  .map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </label>

            <label>
              Monthly limit (₹)
              <input
                required
                type="number"
                min="1"
                step="0.01"
                value={limit}
                onChange={(event) => setLimit(event.target.value)}
                placeholder="Enter budget limit"
                disabled={isSaving}
              />
            </label>
          </div>

          <div className="form-actions">
            <button type="button" className="cancel-btn" onClick={resetForm} disabled={isSaving}>
              Cancel
            </button>
            <button type="submit" className="add-transaction-btn" disabled={isSaving}>
              {isSaving
                ? 'Saving...'
                : editingId !== null ? 'Update Budget' : 'Save Budget'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="empty-transactions">Loading budgets...</div>
      ) : budgets.length === 0 ? (
        <div className="empty-transactions">
          {isKollywood
            ? 'Budget illama eppadi boss? Onnu create pannunga!'
            : 'No budgets yet. Create your first monthly budget.'}
        </div>
      ) : (
        <div className="budget-list">
          {budgets.map((budget) => {
            const spent = Number(budget.spent) || 0
            const budgetLimit = Number(budget.limit) || 0
            const remaining = Number(budget.remaining)
            const percentage = Number(budget.percentage) || 0
            const progress = Math.min(Math.max(percentage, 0), 100)
            const exceeded = budget.status === 'exceeded'
            const warning = budget.status === 'warning'

            return (
              <div className="budget-item" key={budget.id}>
                <div className="budget-item-top">
                  <div className="budget-category">
                    <div className="budget-icon"><PiggyBank size={19} /></div>
                    <div>
                      <strong>{budget.category}</strong>
                      <span>{isKollywood ? 'Indha maasa kanakku' : 'Monthly spending'}</span>
                    </div>
                  </div>

                  <div className="budget-actions">
                    <button title="Edit budget" onClick={() => startEdit(budget)} disabled={isSaving}>
                      <Pencil size={16} />
                    </button>
                    <button title="Delete budget" onClick={() => void deleteBudget(budget.id)} disabled={isSaving}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="budget-amounts">
                  <strong>{formatMoney(spent)}</strong>
                  <span>of {formatMoney(budgetLimit)}</span>
                </div>

                <div className="budget-progress-track">
                  <div
                    className={`budget-progress-fill ${exceeded ? 'exceeded' : warning ? 'warning' : ''}`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="budget-bottom">
                  <span className={exceeded ? 'budget-danger' : warning ? 'budget-warning' : 'budget-remaining'}>
                    {exceeded
                      ? `${formatMoney(Math.abs(remaining))} over budget`
                      : `${formatMoney(remaining)} remaining`}
                  </span>
                  <span>{percentage}% used</span>
                </div>

                {(warning || exceeded) && (
                  <div className={`budget-alert ${exceeded ? 'alert-danger' : ''}`}>
                    <AlertTriangle size={15} />
                    {exceeded
                      ? isKollywood ? 'Aiyayo! Budget-a thaandi poittom!' : 'You have exceeded this budget.'
                      : isKollywood ? 'Thalaivaa, budget limit pakkathula vandhutom!' : 'You are approaching your budget limit.'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}

export default BudgetManager
