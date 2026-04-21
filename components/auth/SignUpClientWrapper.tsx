'use client'
import { useState } from 'react'
import { SignUpForm } from './SignUpForm'

interface Props {
  programSlug: string
}

export function SignUpClientWrapper({ programSlug }: Props) {
  const [sent, setSent] = useState(false)

  if (sent) {
    return (
      <p className="text-green-700">
        Check your inbox — we have sent you a login link.
      </p>
    )
  }

  return <SignUpForm programSlug={programSlug} onSuccess={() => setSent(true)} />
}
