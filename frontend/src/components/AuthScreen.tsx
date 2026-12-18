
import { useState } from 'react'
import type { FormEvent } from 'react'
import {
  Wallet,
  Eye,
  EyeOff,
  TrendingUp,
  ShieldCheck,
  ChartNoAxesCombined,
  Sparkles,
} from 'lucide-react'

import { authApi, type AuthUser } from '../lib/api'
import './AuthScreen.css'

type AuthScreenProps = {
  onAuthenticated: (user: AuthUser) => void
  onOpenPrivacy: () => void
}

function AuthScreen({
  onAuthenticated,
  onOpenPrivacy,
}: AuthScreenProps) {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = isRegister
        ? await authApi.register({ name, email, password })
        : await authApi.login({ email, password })

      onAuthenticated(result.user)
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Authentication failed. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  const switchMode = () => {
    setIsRegister((current) => !current)
    setError('')
    setPassword('')
  }

  return (
    <main className="auth-page">
      {/* LEFT BRAND PANEL */}
      <section className="auth-visual">
        <div className="auth-visual-top">
          <div className="auth-visual-brand">
            <div className="auth-visual-logo">
              <Wallet size={23} />
            </div>
            <span>FINORA</span>
          </div>

          <span className="auth-version">
            <Sparkles size={13} />
            PERSONAL FINANCE
          </span>
        </div>

        <div className="auth-visual-content">
          <span className="auth-eyebrow">
            YOUR MONEY. YOUR RULES. YOUR MOVE.
          </span>

          <h2>
            A Better Way
            <br />
            to Be in <span>Control.</span>
          </h2>

          <div className="auth-cinematic-tagline">
            <p>
              Selavu pannradhu easy…
              <br />
              <strong>control pannradhu dhaan talent!</strong>
            </p>
          </div>

          <p className="auth-description"></p>

          <div className="auth-feature-list">
            <div className="auth-feature">
              <span className="auth-feature-icon">
                <ChartNoAxesCombined size={19} />
              </span>
              <div>
                <strong>Know where it goes</strong>
                <small>Get a clearer picture of your spending.</small>
              </div>
            </div>

            <div className="auth-feature">
              <span className="auth-feature-icon">
                <TrendingUp size={19} />
              </span>
              <div>
                <strong>Make smarter moves</strong>
                <small>Build better habits, one step at a time.</small>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-visual-bottom">
          <ShieldCheck size={17} />
          <span>Your financial data belongs to you.</span>
        </div>

        {/* DECORATIVE FINANCIAL GRAPHIC */}
        <div className="auth-decoration" aria-hidden="true">
          <div className="auth-orbit auth-orbit-one" />
          <div className="auth-orbit auth-orbit-two" />

          <div className="auth-floating-card">
            <span className="auth-floating-label">
              FINANCIAL WELLNESS
            </span>
            <div className="auth-floating-icon">
              <TrendingUp size={21} />
            </div>
            <strong>Stay in control.</strong>
            <span>One smart move at a time.</span>
          </div>
        </div>
      </section>

      {/* RIGHT AUTHENTICATION PANEL */}
      <section className="auth-form-panel">
        <div className="auth-card">
          <div className="auth-brand">
            <div className="auth-logo">
              <Wallet size={27} />
            </div>

            <h1>Finora</h1>
            <p></p>
          </div>

          <div className="auth-heading">
            <span className="auth-heading-eyebrow">
              {isRegister ? 'YOUR JOURNEY STARTS HERE' : 'GOOD TO HAVE YOU BACK'}
            </span>

            <h2>
              {isRegister ? 'Create your account' : 'Welcome back!'}
            </h2>

            <p>
              {isRegister
                ? 'Set up your account and take charge of your finances.'
                : 'Your next smart money move starts right here.'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegister && (
              <label>
                Full name
                <input
                  type="text"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                />
              </label>
            )}

            <label>
              Email address
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                maxLength={255}
                required
              />
            </label>

            <label>
              Password

              <div className="auth-password-field">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  minLength={isRegister ? 8 : undefined}
                  maxLength={72}
                  autoComplete={
                    isRegister ? 'new-password' : 'current-password'
                  }
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword
                    ? <EyeOff size={18} />
                    : <Eye size={18} />}
                </button>
              </div>

              {isRegister && (
                <small>Password must contain at least 8 characters.</small>
              )}
            </label>

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="auth-submit"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : isRegister
                  ? "Let's Get Started"
                  : "Let's Get This Money!"}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister
              ? 'Already have an account?'
              : "New to Finora?"}{' '}

            <button type="button" onClick={switchMode}>
              {isRegister ? 'Sign in' : 'Create your account'}
            </button>
          </p>

          <div className="auth-security">
            <ShieldCheck size={15} />
            <span>Your financial information is private to your account.</span>
          </div>
        </div>

        <p className="auth-copyright">
          FINORA · PLAN SMART. STAY IN CONTROL.
        </p>

        <button
          type="button"
          className="auth-privacy-link"
          onClick={onOpenPrivacy}
        >
          Privacy Policy
        </button>
      </section>
    </main>
  )
}

export default AuthScreen
