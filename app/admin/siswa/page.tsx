import { createClient } from '@/lib/supabase/server'
import { SiswaClient } from '@/components/admin/SiswaClient'

export default async function AdminSiswaPage() {
  const supabase = await createClient()

  const [
    { data: siswaList },
    { data: guruList },
    { count: totalSiswa },
    { count: totalMagang },
    { count: totalSelesai },
  ] = await Promise.all([
    supabase.from('siswa').select('*, guru(id, nama, nip)').order('created_at', { ascending: false }),
    supabase.from('guru').select('id, nama, nip').eq('status', 'aktif'),
    supabase.from('siswa').select('*', { count: 'exact', head: true }),
    supabase.from('magang').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('magang').select('*', { count: 'exact', head: true }).eq('status', 'selesai'),
  ])

  return (
    <SiswaClient
      siswaList={siswaList ?? []}
      guruList={guruList ?? []}
      stats={{
        total: totalSiswa ?? 0,
        magang: totalMagang ?? 0,
        selesai: totalSelesai ?? 0,
      }}
    />
  )
}