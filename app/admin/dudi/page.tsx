import { createClient } from '@/lib/supabase/server'
import { DudiClient } from '@/components/admin/DudiClient'

export default async function AdminDudiPage() {
  const supabase = await createClient()

  const [
    { data: dudiList },
    { count: totalDudi },
    { count: totalAktif },
    { count: totalTidakAktif },
    { count: totalSiswaMagang },
  ] = await Promise.all([
    supabase.from('dudi').select('*').order('created_at', { ascending: false }),
    supabase.from('dudi').select('*', { count: 'exact', head: true }),
    supabase.from('dudi').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('dudi').select('*', { count: 'exact', head: true }).eq('status', 'tidak_aktif'),
    supabase.from('magang').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
  ])

  // Hitung jumlah siswa magang per DUDI
  const dudiWithCount = await Promise.all(
    (dudiList ?? []).map(async (d) => {
      const { count } = await supabase
        .from('magang')
        .select('*', { count: 'exact', head: true })
        .eq('dudi_id', d.id)
        .eq('status', 'aktif')
      return { ...d, siswa_count: count ?? 0 }
    })
  )

  return (
    <DudiClient
      dudiList={dudiWithCount}
      stats={{
        total: totalDudi ?? 0,
        aktif: totalAktif ?? 0,
        tidakAktif: totalTidakAktif ?? 0,
        totalSiswaMagang: totalSiswaMagang ?? 0,
      }}
    />
  )
}