'use client'

import { useEffect, useId } from 'react'

interface Props {
  portalId: string
  formId: string
  email: string
  programSlug: string
  lang?: 'nl' | 'en'
}

export function HubSpotFormEmbed({ portalId, formId, email, programSlug, lang = 'en' }: Props) {
  const uid = useId().replace(/:/g, '')

  useEffect(() => {
    const SCRIPT_ID = 'hs-forms-v2'

    function mountForm() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const hbspt = (window as any).hbspt
      if (!hbspt) return
      hbspt.forms.create({
        portalId,
        formId,
        target: `#hs-${uid}`,
        onFormReady($form: { find: (s: string) => { val: (v: string) => { trigger: (e: string) => void } } }) {
          $form.find('input[name="email"]').val(email).trigger('change')
        },
        onFormSubmitted() {
          // Record submission in Supabase so the portal reliably knows the form was filled
          fetch('/api/mark-form-submitted', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ programSlug }),
          }).finally(() => {
            window.location.reload()
          })
        },
      })
    }

    if (document.getElementById(SCRIPT_ID)) {
      mountForm()
    } else {
      const script = document.createElement('script')
      script.id = SCRIPT_ID
      script.src = '//js.hsforms.net/forms/embed/v2.js'
      script.async = true
      script.onload = mountForm
      document.head.appendChild(script)
    }
  }, [portalId, formId, email, programSlug, uid])

  return (
    <div>
      <p style={{ fontSize: 13, color: 'var(--eq-blue)', opacity: 0.65, marginBottom: 24 }}>
        {lang === 'nl'
          ? 'vul hieronder je gegevens in om je aanmelding te voltooien.'
          : 'please fill in your details below to complete your application.'}
      </p>
      <div id={`hs-${uid}`} />
    </div>
  )
}
