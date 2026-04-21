'use client'
import { useState } from 'react'
import { LoginForm } from '@/components/auth/LoginForm'

export default function LoginPage() {
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
        <p style={{ color: 'var(--eq-blue)' }}>
          check your inbox — we have sent you a login link.
        </p>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-6 py-12 max-w-lg mx-auto">
      <p className="mb-3" style={{ letterSpacing: '0.08em', fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--eq-blue)' }}>
        welcome back
      </p>
      <h1 className="first-letter-italic mb-10" style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2.5rem, 5vw, 4rem)', lineHeight: 1.05, letterSpacing: '-0.02em', color: 'var(--eq-blue)' }}>
        log in.
      </h1>
      <LoginForm onSuccess={() => setSent(true)} />
    </main>
  )
}
