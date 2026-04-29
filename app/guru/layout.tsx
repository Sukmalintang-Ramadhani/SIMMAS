import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { GuruLayoutClient } from '@/components/layout/GuruLayoutClient'

export default async function GuruLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'guru') redirect('/login')

  const { data: settings } = await supabase
    .from('school_settings')
    .select('*')
    .single()

  return (
    <GuruLayoutClient profile={profile} settings={settings}>
      {children}
    </GuruLayoutClient>
  )
}