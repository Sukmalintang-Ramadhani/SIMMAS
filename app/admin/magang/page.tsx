import { createClient } from '@/lib/supabase/server'
import { MagangClient } from '@/components/admin/MagangClient'

export default async function AdminMagangPage() {
  const supabase = await createClient()

  const [
    { data: magangList },
    { count: totalMagang },
    { count: totalAktif },
    { count: totalSelesai },
    { count: totalDibatalkan },
    { data: siswaList },
    { data: dudiList },
    { data: guruList },
  ] = await Promise.all([
    supabase.from('v_magang_detail').select('*').order('created_at', { ascending: false }),
    supabase.from('magang').select('*', { count: 'exact', head: true }),
    supabase.from('magang').select('*', { count: 'exact', head: true }).eq('status', 'aktif'),
    supabase.from('magang').select('*', { count: 'exact', head: true }).eq('status', 'selesai'),
    supabase.from('magang').select('*', { count: 'exact', head: true }).eq('status', 'dibatalkan'),
    supabase.from('siswa').select('id, nama, nis').order('nama'),
    supabase.from('dudi').select('id, nama_perusahaan').eq('status', 'aktif').order('nama_perusahaan'),
    supabase.from('guru').select('id, nama').eq('status', 'aktif').order('nama'),
  ])

  return (
    <MagangClient
      magangList={magangList ?? []}
      siswaList={siswaList ?? []}
      dudiList={dudiList ?? []}
      guruList={guruList ?? []}
      stats={{
        total: totalMagang ?? 0,
        aktif: totalAktif ?? 0,
        selesai: totalSelesai ?? 0,
        dibatalkan: totalDibatalkan ?? 0,
      }}
    />
  )
}