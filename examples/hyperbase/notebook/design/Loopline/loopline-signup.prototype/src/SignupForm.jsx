import { useEffect, useRef, useState } from 'react'
import { useFlowData, useKnob } from '@dfosco/statefully/react'

function GoogleIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.2 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.2 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.2 35 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.3 5.6l6.3 5.3C41.4 35.5 44 30.2 44 24c0-1.2-.1-2.3-.4-3.5z" />
    </svg>
  )
}

function GitHubIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.27-1.69-1.27-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.02 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.18-3.1-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.18 1.18.92-.26 1.91-.39 2.9-.39.99 0 1.98.13 2.9.39 2.21-1.49 3.18-1.18 3.18-1.18.62 1.59.23 2.76.11 3.05.73.81 1.18 1.84 1.18 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.77 1.06.77 2.14v3.17c0 .31.21.67.8.56C20.21 21.39 23.5 17.08 23.5 12 23.5 5.65 18.35.5 12 .5z" />
    </svg>
  )
}

function DemoSocialSignup({ provider, onContinue, onCancel }) {
  const name = provider === 'google' ? 'Google' : 'GitHub'
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="social-signup-title"
        className="w-full max-w-md rounded-lg bg-card p-6 text-foreground shadow-2xl"
        onKeyDown={(event) => {
          if (event.key === 'Escape') onCancel()
        }}
      >
        <h2 id="social-signup-title" className="text-xl font-semibold">Try {name} signup</h2>
        <p className="my-4 text-sm text-muted-foreground">
          This demo uses a sample account. Continue to see the signup confirmation.
        </p>
        <div className="flex justify-end gap-3">
          <button type="button" className="rounded-md border border-border px-3 py-2" onClick={onCancel} autoFocus>
            Cancel
          </button>
          <button type="button" className="rounded-md bg-blue-600 px-3 py-2 text-white" onClick={onContinue}>
            Continue with sample account
          </button>
        </div>
      </section>
    </div>
  )
}

export default function SignupForm() {
  const [showSocial] = useKnob('showSocial', true)
  const sample = useFlowData('signup') ?? {}
  // Keep the visitor's edits in memory. Statefully overrides are stored in the URL.
  const [fullName, setFullName] = useState(sample.fullName ?? '')
  const [email, setEmail] = useState(sample.email ?? '')
  const [company, setCompany] = useState(sample.company ?? '')
  const [password, setPassword] = useState(sample.password ?? '')
  const [agreedToTerms, setAgreedToTerms] = useState(Boolean(sample.agreedToTerms))
  const [status, setStatus] = useState(sample.status ?? 'idle')
  const [oauthProvider, setOauthProvider] = useState('')
  const [oauthOpen, setOauthOpen] = useState(false)
  const isSubmitting = status === 'submitting'
  const isSuccess = status === 'success'
  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  const canSubmit = fullName.trim() && validEmail && company.trim() && password.length >= 8 && agreedToTerms && !isSubmitting
  const userSubmittedRef = useRef(false)

  const handleSubmit = (event) => {
    event.preventDefault()
    if (!canSubmit) return
    userSubmittedRef.current = true
    setStatus('submitting')
  }

  useEffect(() => {
    if (status !== 'submitting' || !userSubmittedRef.current) return
    const timeout = setTimeout(() => {
      setPassword('')
      setStatus('success')
    }, 2500)
    return () => clearTimeout(timeout)
  }, [status])

  const openOAuth = (provider) => {
    setOauthProvider(provider)
    setOauthOpen(true)
  }

  const cancelOAuth = () => {
    setOauthProvider('')
    setOauthOpen(false)
  }

  const authorizeOAuth = () => {
    setFullName('Demo User')
    setPassword('')
    setOauthOpen(false)
    setStatus('success')
  }

  const inputClass =
    'mt-1 block w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground placeholder-muted-foreground shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30'

  return (
    <div className="relative flex w-full items-center justify-center bg-background px-6 py-12 text-foreground lg:min-h-screen">
      <div className="w-full max-w-md">
        {isSuccess ? (
          <div className="rounded-xl border border-green-200 dark:border-green-900 bg-neutral-50 dark:bg-neutral-900 p-6 text-center text-foreground shadow-lg shadow-black/20">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-600 dark:bg-green-500 text-2xl text-white">
              ✓
            </div>
            <h2 className="text-xl font-semibold text-foreground">You&apos;re in!</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Welcome aboard, {fullName || 'friend'}.{' '}
              {oauthProvider
                ? `Signed in with ${oauthProvider === 'google' ? 'Google' : 'GitHub'}.`
                : 'In a live signup, you would get a verification email.'}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Create your account
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Start your 14-day trial. No credit card required. Use sample details in this demo.
              </p>
            </div>

            {showSocial && (
              <>
                <section data-knob-id="showSocial" className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3" aria-label="Social signup options">
                  <button
                    type="button"
                    onClick={() => openOAuth('google')}
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <GoogleIcon />
                    Continue with Google
                  </button>
                  <button
                    type="button"
                    onClick={() => openOAuth('github')}
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-sm font-medium text-foreground shadow-sm hover:bg-muted focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <GitHubIcon />
                    Continue with GitHub
                  </button>
                </section>

                <div className="relative mb-6">
                  <div className="absolute inset-0 flex items-center" aria-hidden="true">
                    <div className="w-full border-t border-border" />
                  </div>
                  <div className="relative flex justify-center">
                    <span className="bg-background px-2 text-xs uppercase tracking-wider text-muted-foreground">
                      or with email
                    </span>
                  </div>
                </div>
              </>
            )}

            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium text-foreground">
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ada Lovelace"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-foreground">
                  Work email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  aria-invalid={email.length > 0 && !validEmail}
                  placeholder="you@company.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="company" className="block text-sm font-medium text-foreground">
                  Company
                </label>
                <input
                  id="company"
                  type="text"
                  autoComplete="organization"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Analytical Engines"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-foreground">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={password.length > 0 && password.length < 8}
                  placeholder="At least 8 characters"
                  className={inputClass}
                />
              </div>

              {email.length > 0 && !validEmail && <p role="alert" className="text-sm text-red-600 dark:text-red-400">Enter a valid work email address.</p>}
              {password.length > 0 && password.length < 8 && <p role="alert" className="text-sm text-red-600 dark:text-red-400">Use at least 8 characters for your password.</p>}
              <div className="flex items-start gap-2 pt-1">
                <input
                  id="terms"
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-border text-indigo-600 focus:ring-indigo-500"
                />
                <label htmlFor="terms" className="text-sm text-muted-foreground">
                  I agree to the{' '}
                  <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                    Terms of Service
                  </a>{' '}
                  and{' '}
                  <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                    Privacy Policy
                  </a>
                  .
                </label>
              </div>

              <button
                type="submit"
                disabled={!canSubmit}
                className={`inline-flex w-full items-center justify-center rounded-md px-4 py-2.5 text-sm font-semibold shadow-sm transition focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 focus:ring-offset-background ${
                  canSubmit
                    ? 'bg-blue-600 dark:bg-blue-500 text-white hover:brightness-110'
                    : 'cursor-not-allowed bg-muted text-muted-foreground'
                }`}
              >
                {isSubmitting ? 'Creating account…' : 'Create account'}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{' '}
              <a href="#" className="font-medium text-indigo-600 hover:text-indigo-500">
                Sign in
              </a>
            </p>
          </>
        )}
      </div>

      {oauthOpen && (
        <DemoSocialSignup provider={oauthProvider} onContinue={authorizeOAuth} onCancel={cancelOAuth} />
      )}
    </div>
  )
}
