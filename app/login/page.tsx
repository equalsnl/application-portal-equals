'use client'
import { useState } from 'react'
import { LoginForm } from '@/components/auth/LoginForm'

export default function LoginPage() {
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
        <p className="text-green-700">
          Check your inbox — we have sent you a login link.
        </p>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold mb-8">Log in to your portal</h1>
      <LoginForm onSuccess={() => setSent(true)} />
    </main>
  )
}
