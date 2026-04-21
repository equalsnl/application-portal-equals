import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getDealsForContact } from '@/lib/hubspot/deals'
import { ApplicationCard } from '@/components/dashboard/ApplicationCard'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('hubspot_contact_id')
    .eq('id', user.id)
    .single()

  if (!profile) {
    return (
      <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
        <p className="text-gray-600">
          No application found yet. Visit a programme page to apply.
        </p>
      </main>
    )
  }

  const deals = await getDealsForContact(profile.hubspot_contact_id)

  if (deals.length === 0) {
    return (
      <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
        <h1 className="text-2xl font-semibold mb-6">My applications</h1>
        <p className="text-gray-500">
          Your application is being processed — check back in a moment.
        </p>
      </main>
    )
  }

  return (
    <main className="min-h-screen px-4 py-10 max-w-lg mx-auto">
      <h1 className="text-2xl font-semibold mb-6">My applications</h1>
      <div className="flex flex-col gap-4">
        {deals.map((deal) => (
          <ApplicationCard key={deal.id} deal={deal} />
        ))}
      </div>
    </main>
  )
}
