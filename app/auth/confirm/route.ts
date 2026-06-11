import { createClient } from '@/lib/supabase/server'
import { NextResponse, type NextRequest } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const tokenHash = searchParams.get('token_hash')
  const type = searchParams.get('type')
  const next = searchParams.get('next') ?? '/dashboard'

  const supabase = createClient()

  // OTP flow (token_hash + type) — magic link or password recovery
  if (tokenHash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: type as 'signup' | 'magiclink' | 'email' | 'recovery',
    })
    if (!error) {
      const destination = type === 'recovery' ? '/auth/set-password' : next
      return NextResponse.redirect(`${origin}${destination}`)
    }
  }

  // PKCE flow (code) — OAuth or password recovery
  // `next` carries the destination (e.g. /auth/set-password for recovery).
  // Supabase does not append `type` in the PKCE callback URL, so we rely on
  // the `next` param set in the original redirectTo.
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login`)
}
