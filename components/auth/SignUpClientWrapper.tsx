'use client'
import { SignUpForm } from './SignUpForm'

interface Props {
  programSlug: string
}

export function SignUpClientWrapper({ programSlug }: Props) {
  return (
    <SignUpForm
      programSlug={programSlug}
      onSuccess={() => { setTimeout(() => { window.location.href = `/dashboard/${programSlug}` }, 1500) }}
    />
  )
}
