'use client'
import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    hbspt?: {
      forms: {
        create: (config: {
          region: string
          portalId: string
          formId: string
          target: string
          onFormSubmitted?: () => void
          onFormReady?: () => void
        }) => void
      }
    }
  }
}

interface Props {
  formId: string
  programName: string
  portalId?: string
}

export function HubSpotFormEmbed({
  formId,
  programName: _programName,
  portalId = process.env.NEXT_PUBLIC_HUBSPOT_PORTAL_ID ?? '',
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const formRendered = useRef(false)

  useEffect(() => {
    if (formRendered.current) return

    function renderForm() {
      if (!containerRef.current || !window.hbspt) return
      window.hbspt.forms.create({
        region: 'eu1',
        portalId,
        formId,
        target: `#hs-form-${formId}`,
        onFormSubmitted: () => {
          window.location.href = '/dashboard'
        },
      })
      formRendered.current = true
    }

    if (window.hbspt) {
      renderForm()
      return
    }

    const script = document.createElement('script')
    script.src = 'https://js-eu1.hsforms.net/forms/v2.js'
    script.async = true
    script.onload = renderForm
    document.head.appendChild(script)
  }, [formId, portalId])

  return (
    <div>
      <div id={`hs-form-${formId}`} ref={containerRef} />
    </div>
  )
}
