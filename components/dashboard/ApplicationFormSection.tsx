'use client'

import { useState, useEffect } from 'react'
import { HubSpotFormEmbed } from './HubSpotFormEmbed'
import { ApplicationFields } from './ApplicationFields'
import type { FormField } from '@/lib/hubspot/forms'

interface Props {
  portalId: string
  formId: string
  email: string
  contactId: string
  fields: FormField[]
  values: Record<string, string>
}

export function ApplicationFormSection({
  portalId,
  formId,
  email,
  contactId,
  fields,
  values,
}: Props) {
  const storageKey = `hs_form_submitted_${contactId}_${formId}`

  // null = not yet checked (avoids flash), true/false = resolved
  const [submitted, setSubmitted] = useState<boolean | null>(null)

  useEffect(() => {
    setSubmitted(localStorage.getItem(storageKey) === '1')
  }, [storageKey])

  // Don't render anything until we've read localStorage to avoid a flash
  if (submitted === null) return null

  if (!submitted) {
    return (
      <HubSpotFormEmbed
        portalId={portalId}
        formId={formId}
        email={email}
        onSubmitted={() => {
          localStorage.setItem(storageKey, '1')
          window.location.reload()
        }}
      />
    )
  }

  return (
    <ApplicationFields
      contactId={contactId}
      fields={fields}
      values={values}
    />
  )
}
