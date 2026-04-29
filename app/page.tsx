import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import LandingPage from '@/components/LandingPage'

export default async function RootPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'admin') redirect('/admin/dashboard')
    if (profile?.role === 'guru') redirect('/guru/dashboard')
    if (profile?.role === 'siswa') redirect('/siswa/dashboard')
  }

  return <LandingPage />
}