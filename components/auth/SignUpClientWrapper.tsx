'use client'
import { SignUpForm } from './SignUpForm'

interface Props {
  programSlug: string
}

export function SignUpClientWrapper({ programSlug }: Props) {
  return (
    <SignUpForm
      programSlug={programSlug}
      onSuccess={() => { window.location.href = `/dashboard/${programSlug}` }}
    />
  )
}
