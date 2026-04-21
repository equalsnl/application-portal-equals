import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function AuthConfirmPage({
  searchParams,
}: {
  searchParams: { code?: string; next?: string }
}) {
  const supabase = createClient()

  if (searchParams.code) {
    await supabase.auth.exchangeCodeForSession(searchParams.code)
  }

  redirect(searchParams.next ?? '/dashboard')
}
