
import { useState } from 'react'
import { ArrowLeft, ShieldCheck, Trash2, AlertTriangle } from 'lucide-react'
import type { AuthUser } from '../lib/api'
import './AccountSettings.css'

type AccountSettingsProps = {
  user: AuthUser
  isKollywood: boolean
  onBack: () => void
  onDeleteAccount: (password: string) => Promise<void>
}

function AccountSettings({
  user,
  isKollywood,
  onBack,
  onDeleteAccount,
}: AccountSettingsProps) {
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [isDeleting, setIsDeleting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canDelete = password.length > 0 && confirmation === 'DELETE'

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (!canDelete || isDeleting) return

    const confirmed = window.confirm(
      'This action is permanent. Your account, transactions and budgets will be deleted. Continue?',
    )

    if (!confirmed) return

    setIsDeleting(true)
    setError(null)

    try {
      await onDeleteAccount(password)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to delete your account. Please try again.',
      )
      setIsDeleting(false)
    }
  }

  return (
    <main className={`account-settings-page ${isKollywood ? 'kollywood' : 'professional'}`}>
      <div className="account-settings-container">
        <button
          type="button"
          className="account-back-button"
          onClick={onBack}
        >
          <ArrowLeft size={18} />
          Back to Finora
        </button>

        <header className="account-settings-header">
          <span className="account-settings-eyebrow">
            FINORA / ACCOUNT
          </span>
          <h1>{isKollywood ? 'Account Settings!' : 'Account Settings'}</h1>
          <p>
            {isKollywood
              ? 'Ungal account details inga manage pannalaam.'
              : 'Manage your account information and security.'}
          </p>
        </header>

        <section className="account-settings-card">
          <div className="account-settings-card-heading">
            <div className="account-settings-icon">
              <ShieldCheck size={21} />
            </div>
            <div>
              <h2>Account Information</h2>
              <p>Your registered Finora account</p>
            </div>
          </div>

          <div className="account-info-grid">
            <div>
              <span>Full name</span>
              <strong>{user.name}</strong>
            </div>
            <div>
              <span>Email address</span>
              <strong>{user.email}</strong>
            </div>
          </div>
        </section>

        <section className="account-settings-card danger-card">
          <div className="account-settings-card-heading">
            <div className="account-settings-icon danger-icon">
              <Trash2 size={21} />
            </div>
            <div>
              <h2>Delete Account</h2>
              <p>Permanently remove your Finora account</p>
            </div>
          </div>

          <div className="deletion-warning">
            <AlertTriangle size={20} />
            <div>
              <strong>This action cannot be undone.</strong>
              <p>
                Deleting your account permanently removes your profile,
                transactions and budgets. You will no longer be able to
                access this account.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="delete-account-form">
            <label htmlFor="delete-password">
              Current password
            </label>
            <input
              id="delete-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your current password"
              required
              maxLength={72}
              disabled={isDeleting}
            />

            <label htmlFor="delete-confirmation">
              Type DELETE to confirm
            </label>
            <input
              id="delete-confirmation"
              type="text"
              autoComplete="off"
              value={confirmation}
              onChange={(event) => setConfirmation(event.target.value)}
              placeholder="Type DELETE"
              required
              disabled={isDeleting}
            />

            {error && (
              <p className="delete-account-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="delete-account-button"
              disabled={!canDelete || isDeleting}
            >
              <Trash2 size={17} />
              {isDeleting ? 'Deleting account...' : 'Permanently Delete Account'}
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}

export default AccountSettings
