'use client'
import { createClient } from '@/lib/supabase/client'

export function LogoutButton() {
  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        fontSize: '0.75rem',
        letterSpacing: '0.06em',
        color: 'var(--eq-blue)',
        opacity: 0.5,
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        fontFamily: 'var(--font-sans)',
        textTransform: 'lowercase',
      }}
    >
      log out
    </button>
  )
}
