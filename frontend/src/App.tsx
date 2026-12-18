
import { useCallback, useEffect, useState } from 'react'
import {
  authApi,
  transactionApi,
  type AuthUser,
  type Transaction,
} from './lib/api'
import {
  LogOut,
  BriefcaseBusiness,
  Clapperboard,
  Wallet,
  TrendingUp,
  TrendingDown,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  ShoppingBag,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react'

import AuthScreen from './components/AuthScreen'
import PrivacyPolicy from './components/PrivacyPolicy'
import Sidebar, { type AppPage } from './components/Sidebar'
import BudgetManager from './components/BudgetManager'
import Analytics from './components/Analytics'
import AccountSettings from './components/AccountSettings'
import './App.css'

type AppMode = 'professional' | 'kollywood'
type TransactionType = 'income' | 'expense'

const categories = [
  'Salary',
  'Freelance',
  'Food',
  'Food & Dining',
  'Transport',
  'Housing',
  'Shopping',
  'Entertainment',
  'Health',
  'Other',
]

const getLocalDateString = () => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const formatDate = (date: string) => {
  const [year, month, day] = date.split('-').map(Number)
  const parsedDate = new Date(year, month - 1, day)

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(parsedDate)
}

const money = (amount: number) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)

function App() {
  const [mode, setMode] = useState<AppMode>(() => {
    try {
      const savedMode = localStorage.getItem('finora-mode')
      return savedMode === 'kollywood' ? 'kollywood' : 'professional'
    } catch {
      return 'professional'
    }
  })

  const [user, setUser] = useState<AuthUser | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [activePage, setActivePage] = useState<AppPage>('dashboard')
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false)
  const [showAccountSettings, setShowAccountSettings] = useState(false)

  const handleModeChange = (nextMode: AppMode) => {
    setMode(nextMode)

    try {
      localStorage.setItem('finora-mode', nextMode)
    } catch {
      // The selected mode still works for the current session.
    }
  }

  useEffect(() => {
    let active = true

    authApi.getMe()
      .then(({ user }) => {
        if (active) setUser(user)
      })
      .catch(() => {
        if (active) setUser(null)
      })
      .finally(() => {
        if (active) setAuthLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const currentDate = new Date()

  const currentMonthLabel = new Intl.DateTimeFormat('en-IN', {
    month: 'long',
    year: 'numeric',
  }).format(currentDate)

  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true)
  const [isSavingTransaction, setIsSavingTransaction] = useState(false)
  const [deletingTransactionId, setDeletingTransactionId] = useState<number | null>(null)
  const [transactionError, setTransactionError] = useState<string | null>(null)

  const getFriendlyError = (error: unknown, fallback: string) => {
    if (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) {
      return 'Unable to connect to the Finora server. Check that the backend is running, then try again.'
    }

    return error instanceof Error ? error.message : fallback
  }

  const loadTransactions = useCallback(async () => {
    setIsLoadingTransactions(true)
    setTransactionError(null)

    try {
      const data = await transactionApi.getAll()
      setTransactions(data)
    } catch (error) {
      setTransactionError(
        getFriendlyError(error, 'Unable to load transactions from the server.')
      )
    } finally {
      setIsLoadingTransactions(false)
    }
  }, [])

  useEffect(() => {
    if (user) {
      void loadTransactions()
    } else {
      setTransactions([])
      setIsLoadingTransactions(false)
    }
  }, [user, loadTransactions])

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')

  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [date, setDate] = useState(getLocalDateString())
  const [type, setType] = useState<TransactionType>('expense')

  const isKollywood = mode === 'kollywood'

  const pageHeadings: Record<AppPage, { professional: string; kollywood: string; description: string }> = {
    dashboard: {
      professional: 'Dashboard',
      kollywood: 'Mass Entry!',
      description: isKollywood
        ? 'Vanakkam thalaivaa! Innaiku kanakku eppadi?'
        : `${user?.name ?? 'Welcome'}, here's your financial overview.`,
    },
    transactions: {
      professional: 'Transactions',
      kollywood: 'Kanakku Details!',
      description: isKollywood
        ? 'Vandhadhu evlo? Ponadhu evlo? Ella details-um inga!'
        : 'Review, search and manage your income and expenses.',
    },
    budgets: {
      professional: 'Monthly Budgets',
      kollywood: 'Budget Control!',
      description: isKollywood
        ? 'Selavukku oru limit poduvom; budget-ah control pannuvom!'
        : 'Set spending limits and keep your monthly expenses on track.',
    },
    analytics: {
      professional: 'Analytics',
      kollywood: 'Money Analysis!',
      description: isKollywood
        ? 'Ungaloda money story-ah data vechu paakalaam!'
        : 'Understand your spending patterns and financial performance.',
    },
  }
  const currentHeading = pageHeadings[activePage]



  // FINANCIAL CALCULATIONS

  const income = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0)

  const expenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)

  const balance = income - expenses

  const savingsRate =
    income > 0
      ? Math.round((balance / income) * 100)
      : 0

  // CURRENT-MONTH DASHBOARD SNAPSHOT
  const currentMonthKey = `${currentDate.getFullYear()}-${String(
    currentDate.getMonth() + 1
  ).padStart(2, '0')}`

  const currentMonthTransactions = transactions.filter((item) =>
    item.date.startsWith(currentMonthKey)
  )

  const monthlyIncome = currentMonthTransactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0)

  const monthlyExpenses = currentMonthTransactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0)

  const monthlyNet = monthlyIncome - monthlyExpenses
  const monthlySavingsRate =
    monthlyIncome > 0
      ? Math.round((monthlyNet / monthlyIncome) * 100)
      : 0

  const recentTransactions = [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  // TRANSACTION SEARCH AND FILTER

  const filteredTransactions = transactions
    .filter(
      (item) => filter === 'all' || item.type === filter
    )
    .filter((item) =>
      `${item.title} ${item.category}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .sort((a, b) => b.date.localeCompare(a.date))

  // RESET TRANSACTION FORM

  const resetForm = () => {
    setTitle('')
    setAmount('')
    setCategory('Food')
    setDate(getLocalDateString())
    setType('expense')
    setEditingId(null)
    setShowForm(false)
  }

  // OPEN ADD TRANSACTION FORM

  const openAddForm = () => {
    resetForm()
    setShowForm(true)
  }

  const openAddFormWithType = (nextType: TransactionType) => {
    resetForm()
    setType(nextType)
    setActivePage('transactions')
    setShowForm(true)
  }

  // SAVE OR UPDATE TRANSACTION

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault()

    const numericAmount = Number(amount)

    if (
      !title.trim() ||
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0 ||
      !date
    ) {
      return
    }

    const payload = {
      title: title.trim(),
      amount: numericAmount,
      category,
      date,
      type,
    }

    setIsSavingTransaction(true)
    setTransactionError(null)

    try {
      if (editingId !== null) {
        const updatedTransaction = await transactionApi.update(editingId, payload)
        setTransactions((current) =>
          current.map((item) =>
            item.id === editingId ? updatedTransaction : item
          )
        )
      } else {
        const newTransaction = await transactionApi.create(payload)
        setTransactions((current) => [...current, newTransaction])
      }

      resetForm()
    } catch (error) {
      setTransactionError(getFriendlyError(error, 'Unable to save transaction.'))
    } finally {
      setIsSavingTransaction(false)
    }
  }


  // EDIT TRANSACTION

  const editTransaction = (item: Transaction) => {
    setTitle(item.title)
    setAmount(String(item.amount))
    setCategory(item.category)
    setDate(item.date)
    setType(item.type)
    setEditingId(item.id)
    setShowForm(true)
  }

  // DELETE TRANSACTION

  const deleteTransaction = async (id: number) => {
    const confirmed = window.confirm(
      isKollywood
        ? 'Indha scene-ah delete pannidalaama?'
        : 'Are you sure you want to delete this transaction?'
    )

    if (!confirmed) return

    setDeletingTransactionId(id)
    setTransactionError(null)

    try {
      await transactionApi.delete(id)
      setTransactions((current) => current.filter((item) => item.id !== id))
    } catch (error) {
      setTransactionError(getFriendlyError(error, 'Unable to delete transaction.'))
    } finally {
      setDeletingTransactionId(null)
    }
  }

  const handleLogout = async () => {
    try {
      await authApi.logout()
      setTransactions([])
      setTransactionError(null)
      setShowForm(false)
      setEditingId(null)
      setUser(null)
    } catch (error) {
      setTransactionError(
        getFriendlyError(error, 'Unable to log out. Please try again.'),
      )
    }
  }

  const handleDeleteAccount = async (password: string) => {
    await authApi.deleteAccount(password)

    setTransactions([])
    setTransactionError(null)
    setShowForm(false)
    setEditingId(null)
    setActivePage('dashboard')
    setShowAccountSettings(false)
    setUser(null)
  }

  if (authLoading) {
    return (
      <main className="auth-page">
        <p>Checking your Finora session...</p>
      </main>
    )
  }

  if (showPrivacyPolicy) {
    return <PrivacyPolicy onBack={() => setShowPrivacyPolicy(false)} />
  }

  if (showAccountSettings && user) {
    return (
      <AccountSettings
        user={user}
        isKollywood={isKollywood}
        onBack={() => setShowAccountSettings(false)}
        onDeleteAccount={handleDeleteAccount}
      />
    )
  }

  if (!user) {
    return (
      <AuthScreen
        onAuthenticated={(authenticatedUser) => setUser(authenticatedUser)}
        onOpenPrivacy={() => setShowPrivacyPolicy(true)}
      />
    )
  }

  return (
    <div className={`app-layout ${mode}`}>
      <Sidebar
        userName={user.name}
        activePage={activePage}
        onNavigate={setActivePage}
        onSettings={() => setShowAccountSettings(true)}
      />

      <main className="main-content">

        {/* DASHBOARD HEADER */}

        <header className="dashboard-header">
          <div>
            <span className="eyebrow">
              FINORA / YOUR MONEY SPACE
            </span>

            <h1>{isKollywood ? currentHeading.kollywood : currentHeading.professional}</h1>
            <p>{currentHeading.description}</p>
          </div>

          <div className="header-actions">
            <div className="mode-switcher">
              <button
                className={`mode-button ${
                  mode === 'professional' ? 'selected' : ''
                }`}
                onClick={() => handleModeChange('professional')}
                aria-pressed={mode === 'professional'}
              >
                <BriefcaseBusiness size={16} />
                Professional
              </button>

              <button
                className={`mode-button ${
                  mode === 'kollywood' ? 'selected' : ''
                }`}
                onClick={() => handleModeChange('kollywood')}
                aria-pressed={mode === 'kollywood'}
              >
                <Clapperboard size={16} />
                Dei Kanakku!
              </button>
            </div>

            <div className="header-date">
              {currentMonthLabel}
            </div>

            <button
              type="button"
              className="mode-button"
              onClick={() => void handleLogout()}
              title="Log out"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </header>

        {activePage === 'dashboard' && (
          <>
        {/* WELCOME BANNER */}

        <section className="welcome-banner">
          <div>
            <span className="eyebrow">
              {isKollywood
                ? 'UNGAL PANAM, UNGAL RULES'
                : 'FINANCIAL OVERVIEW'}
            </span>

            <h2>
              {isKollywood
                ? 'Kaasu vandha mattum podhadhu... adha kaapathavum theriyanum!'
                : 'Your money. Your decisions.'}
            </h2>

            <p>
              {isKollywood
                ? 'Ovvoru roobayum enga pogudhu nu namma paathukkalaam!'
                : 'Track your income, manage expenses and reach your financial goals.'}
            </p>
          </div>

          <div className="welcome-icon">
            <Wallet size={38} />
          </div>
        </section>

        {/* FINANCIAL SUMMARY */}

        <section className="summary-grid">

          <div className="summary-card balance-card">
            <div className="card-top">
              <span>
                {isKollywood ? 'Kaiyila Evlo?' : 'Total Balance'}
              </span>

              <div className="summary-icon">
                <Wallet size={20} />
              </div>
            </div>

            <h2>{money(balance)}</h2>

            <p className="card-note">
              <TrendingUp size={15} />
              Available balance
            </p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>
                {isKollywood ? 'Vasool Nalla Irukka?' : 'Total Income'}
              </span>

              <div className="summary-icon income-icon">
                <TrendingUp size={20} />
              </div>
            </div>

            <h2>{money(income)}</h2>

            <p className="card-note positive">
              <ArrowUpRight size={15} />
              Money received
            </p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>
                {isKollywood ? 'Kaasu Enga Pochu?' : 'Total Expenses'}
              </span>

              <div className="summary-icon expense-icon">
                <TrendingDown size={20} />
              </div>
            </div>

            <h2>{money(expenses)}</h2>

            <p className="card-note negative">
              <ArrowDownRight size={15} />
              Money spent
            </p>
          </div>

          <div className="summary-card">
            <div className="card-top">
              <span>
                {isKollywood ? 'Micham Evlo?' : 'Savings Rate'}
              </span>

              <div className="summary-icon savings-icon">
                <TrendingUp size={20} />
              </div>
            </div>

            <h2>{savingsRate}%</h2>

            <p className="card-note positive">
              Income saved
            </p>
          </div>

        </section>

        {/* RECENT TRANSACTIONS, MONTHLY SNAPSHOT AND QUICK ACTIONS */}
        <section
          className="dashboard-home-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'minmax(0, 1.5fr) minmax(280px, 1fr)',
            gap: '20px',
            marginTop: '24px',
            alignItems: 'start',
          }}
        >
          <div
            className="dashboard-card"
            style={{ padding: '22px', minWidth: 0 }}
          >
            <div className="section-heading">
              <div>
                <h3>{isKollywood ? 'Recent Scenes!' : 'Recent Transactions'}</h3>
                <p>
                  {isKollywood
                    ? 'Ungaloda latest money updates.'
                    : 'Your latest income and expenses.'}
                </p>
              </div>
              <button
                type="button"
                className="add-transaction-btn"
                onClick={() => setActivePage('transactions')}
              >
                {isKollywood ? 'Ella Kanakkum' : 'View All'}
              </button>
            </div>

            {isLoadingTransactions ? (
              <p className="empty-transactions">Loading recent transactions...</p>
            ) : transactionError && transactions.length === 0 ? (
              <div className="empty-transactions">
                Unable to load recent transactions. Visit Transactions and retry.
              </div>
            ) : recentTransactions.length === 0 ? (
              <div className="empty-transactions">
                {isKollywood
                  ? 'Innum kanakku aarambikkala! Oru transaction add pannunga.'
                  : 'No transactions yet. Add your first income or expense.'}
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '0' }}>
                {recentTransactions.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'minmax(0, 1fr) auto',
                      alignItems: 'center',
                      gap: '12px',
                      padding: '13px 0',
                      borderBottom: '1px solid var(--border-color, #e7ebe7)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', minWidth: 0 }}>
                      <div className="transaction-icon">
                        {item.type === 'income' ? (
                          <TrendingUp size={18} />
                        ) : (
                          <ShoppingBag size={18} />
                        )}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <strong style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {item.title}
                        </strong>
                        <span style={{ color: 'var(--text-muted, #7b8580)', fontSize: '0.82rem' }}>
                          {item.category} · {formatDate(item.date)}
                        </span>
                      </div>
                    </div>
                    <strong className={item.type === 'income' ? 'amount-income' : 'amount-expense'}>
                      {item.type === 'income' ? '+' : '−'}{money(item.amount)}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: 'grid', gap: '20px', minWidth: 0 }}>
            <div className="dashboard-card" style={{ padding: '22px' }}>
              <div className="section-heading">
                <div>
                  <h3>{isKollywood ? 'Indha Maadha Kanakku' : 'Monthly Snapshot'}</h3>
                  <p>{currentMonthLabel}</p>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                <div style={{ padding: '14px', borderRadius: '12px', background: isKollywood ? '#30231e' : 'var(--surface-muted, #f4f7f4)' }}>
                  <span style={{ display: 'block', color: isKollywood ? '#c9bdb3' : 'var(--text-muted, #7b8580)', fontSize: '0.82rem' }}>
                    {isKollywood ? 'Vandhadhu' : 'Income'}
                  </span>
                  <strong style={{ display: 'block', marginTop: '6px', color: isKollywood ? '#fff0c9' : 'var(--text-primary, #1f2924)' }}>{money(monthlyIncome)}</strong>
                </div>
                <div style={{ padding: '14px', borderRadius: '12px', background: isKollywood ? '#30231e' : 'var(--surface-muted, #f4f7f4)' }}>
                  <span style={{ display: 'block', color: isKollywood ? '#c9bdb3' : 'var(--text-muted, #7b8580)', fontSize: '0.82rem' }}>
                    {isKollywood ? 'Ponadhu' : 'Expenses'}
                  </span>
                  <strong style={{ display: 'block', marginTop: '6px', color: isKollywood ? '#fff0c9' : 'var(--text-primary, #1f2924)' }}>{money(monthlyExpenses)}</strong>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginTop: '16px' }}>
                <span style={{ color: 'var(--text-muted, #7b8580)', fontSize: '0.88rem' }}>
                  {isKollywood ? 'Indha maadha balance' : 'Net this month'}
                </span>
                <strong className={monthlyNet >= 0 ? 'amount-income' : 'amount-expense'}>
                  {money(monthlyNet)}
                </strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', marginTop: '10px' }}>
                <span style={{ color: 'var(--text-muted, #7b8580)', fontSize: '0.88rem' }}>
                  {isKollywood ? 'Savings rate' : 'Savings rate'}
                </span>
                <strong>{monthlySavingsRate}%</strong>
              </div>
            </div>

            <div className="dashboard-card" style={{ padding: '22px' }}>
              <div className="section-heading">
                <div>
                  <h3>{isKollywood ? 'Quick Mass Actions!' : 'Quick Actions'}</h3>
                  <p>{isKollywood ? 'Oru click-la kanakku podunga.' : 'Manage your money faster.'}</p>
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  className="add-transaction-btn"
                  onClick={() => openAddFormWithType('income')}
                >
                  <Plus size={16} /> Add Income
                </button>
                <button
                  type="button"
                  className="add-transaction-btn"
                  onClick={() => openAddFormWithType('expense')}
                >
                  <Plus size={16} /> Add Expense
                </button>
                <button
                  type="button"
                  className="add-transaction-btn"
                  style={{ gridColumn: '1 / -1' }}
                  onClick={() => setActivePage('budgets')}
                >
                  <Wallet size={16} /> {isKollywood ? 'Budget Set Pannu' : 'Set Budget'}
                </button>
              </div>
            </div>
          </div>
        </section>

        <style>{`
          @media (max-width: 900px) {
            .dashboard-home-grid {
              grid-template-columns: minmax(0, 1fr) !important;
            }
          }
          @media (max-width: 520px) {
            .dashboard-home-grid .section-heading {
              align-items: flex-start;
              gap: 12px;
            }
            .dashboard-home-grid .add-transaction-btn {
              white-space: normal;
            }
          }
        `}</style>
          </>
        )}

        {/* TRANSACTION MANAGEMENT */}

        {activePage === 'transactions' && (
        <section className="dashboard-card transactions-card">
          <div className="section-heading">
            <div>
              <h3>
                {isKollywood
                  ? 'Nadandhadhu Enna Scene?'
                  : 'Transactions'}
              </h3>

              <p>
                {isKollywood
                  ? 'Vandhadhu evlo? Ponadhu evlo?'
                  : 'Manage your income and expenses.'}
              </p>
            </div>

            <button
              className="add-transaction-btn"
              onClick={openAddForm}
            >
              <Plus size={17} />

              {isKollywood
                ? 'Pudhu Scene Start!'
                : 'Add Transaction'}
            </button>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="transaction-tools">
            <div className="transaction-search">
              <Search size={17} />

              <input
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder={
                  isKollywood
                    ? 'Enna thedureenga?'
                    : 'Search transactions...'
                }
              />
            </div>

            <select
              value={filter}
              onChange={(event) =>
                setFilter(event.target.value)
              }
            >
              <option value="all">All transactions</option>
              <option value="income">Income</option>
              <option value="expense">Expenses</option>
            </select>
          </div>

          {/* ADD / EDIT FORM */}

          {showForm && (
            <form
              className="transaction-form"
              onSubmit={handleSubmit}
            >
              <div className="form-heading">
                <h3>
                  {editingId !== null
                    ? isKollywood
                      ? 'Scene-a Maathalaama?'
                      : 'Edit Transaction'
                    : isKollywood
                      ? 'Pudhu Kanakku Podu!'
                      : 'Add Transaction'}
                </h3>

                <button
                  type="button"
                  className="close-form-btn"
                  onClick={resetForm}
                >
                  <X size={19} />
                </button>
              </div>

              <div className="form-type-switch">
                <button
                  type="button"
                  className={
                    type === 'expense'
                      ? 'active expense-choice'
                      : ''
                  }
                  onClick={() => setType('expense')}
                >
                  Expense
                </button>

                <button
                  type="button"
                  className={
                    type === 'income'
                      ? 'active income-choice'
                      : ''
                  }
                  onClick={() => setType('income')}
                >
                  Income
                </button>
              </div>

              <div className="form-grid">
                <label>
                  Description

                  <input
                    required
                    value={title}
                    onChange={(event) =>
                      setTitle(event.target.value)
                    }
                    placeholder="e.g. Grocery shopping"
                  />
                </label>

                <label>
                  Amount (₹)

                  <input
                    required
                    type="number"
                    min="1"
                    step="0.01"
                    value={amount}
                    onChange={(event) =>
                      setAmount(event.target.value)
                    }
                    placeholder="Enter amount"
                  />
                </label>

                <label>
                  Category

                  <select
                    value={category}
                    onChange={(event) =>
                      setCategory(event.target.value)
                    }
                  >
                    {categories.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>

                <label>
                  Date

                  <input
                    required
                    type="date"
                    value={date}
                    onChange={(event) =>
                      setDate(event.target.value)
                    }
                  />
                </label>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={resetForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="add-transaction-btn"
                  disabled={isSavingTransaction}
                >
                  {isSavingTransaction
                    ? 'Saving...'
                    : editingId !== null
                      ? 'Update Transaction'
                      : 'Save Transaction'}
                </button>
              </div>
            </form>
          )}

          {/* API CONNECTION / ACTION ERROR */}
          {transactionError && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '12px',
                padding: '14px 16px',
                marginBottom: '16px',
                borderRadius: '12px',
                border: '1px solid #e7a3a3',
                background: isKollywood ? 'rgba(150, 55, 45, 0.18)' : '#fff1f1',
                color: isKollywood ? '#ffd2c9' : '#9b2929',
              }}
            >
              <span>{transactionError}</span>
              <button
                type="button"
                onClick={() => void loadTransactions()}
                disabled={isLoadingTransactions}
                style={{
                  border: '1px solid currentColor',
                  borderRadius: '8px',
                  padding: '8px 14px',
                  background: 'transparent',
                  color: 'inherit',
                  cursor: isLoadingTransactions ? 'wait' : 'pointer',
                  opacity: isLoadingTransactions ? 0.6 : 1,
                }}
              >
                {isLoadingTransactions ? 'Retrying...' : 'Retry'}
              </button>
            </div>
          )}

          {/* TRANSACTION TABLE - DESKTOP */}
          <div className="transaction-table desktop-transaction-table">
            <div className="transaction-row table-header">
              <span>Transaction</span>
              <span>Category</span>
              <span>Date</span>
              <span>Amount</span>
              <span>Actions</span>
            </div>

            {isLoadingTransactions ? (
              <div className="empty-transactions">Loading transactions...</div>
            ) : transactionError && transactions.length === 0 ? (
              <div className="empty-transactions">
                Unable to load transactions. Use Retry above to reconnect.
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="empty-transactions">
                {isKollywood
                  ? 'Innum endha scene-um illa pola!'
                  : 'No transactions found.'}
              </div>
            ) : (
              filteredTransactions.map((item) => (
                <div className="transaction-row" key={item.id}>
                  <div className="transaction-name">
                    <div className="transaction-icon">
                      {item.type === 'income' ? (
                        <TrendingUp size={18} />
                      ) : (
                        <ShoppingBag size={18} />
                      )}
                    </div>
                    <strong>{item.title}</strong>
                  </div>

                  <span className="transaction-category">{item.category}</span>
                  <span className="transaction-date">{formatDate(item.date)}</span>

                  <strong className={item.type === 'income' ? 'amount-income' : 'amount-expense'}>
                    {item.type === 'income' ? '+' : '-'}{money(item.amount)}
                  </strong>

                  <div className="transaction-actions">
                    <button type="button" title="Edit" aria-label={`Edit ${item.title}`} onClick={() => editTransaction(item)}>
                      <Pencil size={16} />
                    </button>
                    <button type="button" title="Delete" aria-label={`Delete ${item.title}`} onClick={() => void deleteTransaction(item.id)} disabled={deletingTransactionId === item.id}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* TRANSACTION CARDS - MOBILE */}
          <div className="mobile-transaction-list">
            {isLoadingTransactions ? (
              <div className="empty-transactions">Loading transactions...</div>
            ) : transactionError && transactions.length === 0 ? (
              <div className="empty-transactions">
                Unable to load transactions. Use Retry above to reconnect.
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="empty-transactions">
                {isKollywood
                  ? 'Innum endha scene-um illa pola!'
                  : 'No transactions found.'}
              </div>
            ) : (
              filteredTransactions.map((item) => (
                <article className="mobile-transaction-card" key={item.id}>
                  <div className="mobile-transaction-top">
                    <div className="mobile-transaction-info">
                      <div className="transaction-icon">
                        {item.type === 'income' ? (
                          <TrendingUp size={19} />
                        ) : (
                          <ShoppingBag size={19} />
                        )}
                      </div>
                      <div className="mobile-transaction-details">
                        <strong>{item.title}</strong>
                        <span>{item.category}</span>
                      </div>
                    </div>

                    <strong className={item.type === 'income' ? 'amount-income mobile-transaction-amount' : 'amount-expense mobile-transaction-amount'}>
                      {item.type === 'income' ? '+' : '-'}{money(item.amount)}
                    </strong>
                  </div>

                  <div className="mobile-transaction-bottom">
                    <span className="transaction-date">{formatDate(item.date)}</span>
                    <div className="transaction-actions">
                      <button type="button" title="Edit" aria-label={`Edit ${item.title}`} onClick={() => editTransaction(item)}>
                        <Pencil size={16} />
                      </button>
                      <button type="button" title="Delete" aria-label={`Delete ${item.title}`} onClick={() => void deleteTransaction(item.id)} disabled={deletingTransactionId === item.id}>
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
        )}

        {/* BUDGET MANAGEMENT */}

        {activePage === 'budgets' && <BudgetManager
          transactions={transactions}
          isKollywood={isKollywood}
        />}

        {/* FINANCIAL ANALYTICS */}

        {activePage === 'analytics' && <Analytics
          transactions={transactions}
          isKollywood={isKollywood}
        />}

        {/* FOOTER */}

        <footer className="dashboard-footer">
          <span>
            Finora © {currentDate.getFullYear()} · Personal Finance Management
          </span>
          <button
            type="button"
            className="dashboard-privacy-link"
            onClick={() => setShowPrivacyPolicy(true)}
          >
            Privacy Policy
          </button>
        </footer>

      </main>
    </div>
  )
}

export default App
