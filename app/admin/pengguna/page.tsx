import { createClient } from '@/lib/supabase/server'
import { PenggunaClient } from '@/components/admin/PenggunaClient'

export default async function AdminPenggunaPage() {
  const supabase = await createClient()

  const { data: userList } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: true })

  return <PenggunaClient userList={userList ?? []} />
}