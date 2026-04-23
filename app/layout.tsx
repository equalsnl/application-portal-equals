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
      <body className="min-h-screen antialiased" style={{ backgroundColor: 'var(--eq-paper)', color: 'var(--eq-blue)', fontFamily: 'var(--font-sans)' }}>
        <header className="px-6 py-5 border-b flex items-center justify-between" style={{ borderColor: 'var(--eq-line)', backgroundColor: 'var(--eq-paper)' }}>
          <a href="https://equals.nl">
            <Image
              src="/assets/equals-logo-blue.png"
              alt="Equals"
              width={100}
              height={32}
              priority
            />
          </a>
          {user && <LogoutButton />}
        </header>
        {children}
      </body>
    </html>
  )
}
