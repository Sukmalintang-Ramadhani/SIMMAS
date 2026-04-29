import { createClient } from '@/lib/supabase/server'
import { GuruClient } from '@/components/admin/GuruClient'

export default async function AdminGuruPage() {
  const supabase = await createClient()

  const [
    { data: guruList },
    { count: totalGuru },
    { count: totalAktif },
    { count: totalSiswa },
  ] = await Promise.all([
    supabase.from('guru').select('*, siswa(id)').order('created_at', { ascending: false }),
    supabase.from('guru').select('*', { count: 'exact', head: true }),
    supabase.from('guru').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('siswa').select('*', { count: 'exact', head: true }),
  ])

  return (
    <GuruClient
      guruList={guruList ?? []}
      stats={{
        total: totalGuru ?? 0,
        aktif: totalAktif ?? 0,
        totalSiswa: totalSiswa ?? 0,
        rataRata: totalGuru ? Math.round((totalSiswa ?? 0) / totalGuru) : 0,
      }}
    />
  )
}