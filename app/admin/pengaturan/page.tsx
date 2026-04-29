import { createClient } from '@/lib/supabase/server'
import { PengaturanClient } from '@/components/admin/PengaturanClient'

export default async function AdminPengaturanPage() {
  const supabase = await createClient()

  const { data: settings } = await supabase
    .from('school_settings')
    .select('*')
    .single()

  return <PengaturanClient settings={settings} />
}