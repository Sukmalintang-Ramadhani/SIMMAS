import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from '@/components/admin/DashboardClient'

export default async function AdminDashboardPage() {
  const supabase = await createClient()

  const [
    { count: totalSiswa },
    { count: totalGuru },
    { count: totalDudi },
    { count: totalMagang },
    { data: magangTerbaru },
    { data: logbookTerbaru },
    { data: dudiAktif },
  ] = await Promise.all([
    supabase.from('siswa').select('*', { count: 'exact', head: true }),
    supabase.from('guru').select('*', { count: 'exact', head: true }),
    supabase.from('dudi').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('magang').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('v_magang_detail').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('v_jurnal_detail').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('dudi').select('id, nama_perusahaan, alamat').eq('status', 'aktif').limit(5),
  ])

  // Hitung siswa magang per DUDI
  const dudiWithCount = await Promise.all(
    (dudiAktif ?? []).map(async (d) => {
      const { count } = await supabase
        .from('magang')
        .select('*', { count: 'exact', head: true })
        .eq('dudi_id', d.id)
        .eq('status', 'aktif')
      return { ...d, siswa_count: count ?? 0 }
    })
  )

  return (
    <DashboardClient
      stats={{
        totalSiswa: totalSiswa ?? 0,
        totalDudi: totalDudi ?? 0,
        totalMagang: totalMagang ?? 0,
        totalGuru: totalGuru ?? 0,
      }}
      magangTerbaru={magangTerbaru ?? []}
      logbookTerbaru={logbookTerbaru ?? []}
      dudiAktif={dudiWithCount}
    />
  )
}