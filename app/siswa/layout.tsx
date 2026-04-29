import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { SiswaLayoutClient } from '@/components/layout/SiswaLayoutClient'

export default async function SiswaLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'siswa') redirect('/login')

  const { data: settings } = await supabase
    .from('school_settings')
    .select('*')
    .single()

  return (
    <SiswaLayoutClient profile={profile} settings={settings}>
      {children}
    </SiswaLayoutClient>
  )
}