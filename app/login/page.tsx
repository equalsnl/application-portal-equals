import { LoginForm } from '@/components/auth/LoginForm'

export default function LoginPage() {
  return (
    <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
      <p className="mb-3" style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)' }}>
        welcome back
      </p>
      <h1 className="first-letter-italic mb-10" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)' }}>
        log in.
      </h1>
      <LoginForm />
      <p className="mt-6" style={{ fontSize: '0.85rem', color: 'var(--eq-blue)', opacity: 0.6 }}>
        <a href="/forgot-password" style={{ textDecoration: 'underline' }}>forgot your password?</a>
      </p>
      <p className="mt-10" style={{ fontSize: '0.85rem', color: 'var(--eq-blue)', opacity: 0.55 }}>
        no account yet? apply via{' '}
        <a href="https://equals.nl/equals-in-tech" style={{ textDecoration: 'underline', opacity: 1 }}>equals in tech</a>
        {' '}or{' '}
        <a href="https://equals.nl/language-courses" style={{ textDecoration: 'underline', opacity: 1 }}>language courses</a>.
      </p>
    </main>
  )
}
