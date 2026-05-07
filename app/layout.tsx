import type { Metadata } from 'next'
import Image from 'next/image'
import { createClient } from '@/lib/supabase/server'
import { LogoutButton } from '@/components/auth/LogoutButton'
import './globals.css'

export const metadata: Metadata = {
  title: 'Equals Application Portal',
  description: 'Track your Equals programme application',
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <html lang="nl">
      <body className="min-h-screen antialiased" style={{ color: 'var(--eq-blue)', fontFamily: 'var(--font-sans)' }}>
        <header style={{ background: '#fff', borderBottom: '1px solid #E7E3D8', position: 'sticky', top: 0, zIndex: 40 }}>
          {/* top strip — hidden on mobile */}
          <div className="hidden md:flex" style={{ borderBottom: '1px solid #F1EEE4', height: 44, alignItems: 'center' }}>
            <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <nav style={{ display: 'flex', gap: 28 }}>
                <a href="https://equals.nl" style={{ fontSize: 14, color: 'var(--eq-blue)', textDecoration: 'none' }}>equals memberclub</a>
                <a href="https://equals.nl" style={{ fontSize: 14, color: 'var(--eq-blue)', textDecoration: 'none' }}>equals in tech</a>
                <a href="https://equals.nl" style={{ fontSize: 14, color: 'var(--eq-blue)', textDecoration: 'none' }}>equals in entrepreneurship</a>
              </nav>
              <span style={{ fontSize: 14, color: 'var(--eq-blue)' }}>search</span>
            </div>
          </div>
          {/* logo row */}
          <div className="dash-logo-row" style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <a href="https://equals.nl" style={{ display: 'inline-flex', alignItems: 'center' }}>
              <Image
                src="/assets/equals-logo-blue.png"
                alt="Equals"
                width={100}
                height={40}
                priority
              />
            </a>
            {user && <LogoutButton />}
          </div>
        </header>
        {children}
      </body>
    </html>
  )
}
