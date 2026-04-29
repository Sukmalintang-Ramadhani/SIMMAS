import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { AdminLayoutClient } from '@/components/layout/AdminLayoutClient'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/login')

  const { data: settings } = await supabase.from('school_settings').select('*').single()

  return (
    <AdminLayoutClient profile={profile} settings={settings}>
      {children}
    </AdminLayoutClient>
  )
}