import { createClient } from '@/lib/supabase/server'
import { SiswaJurnalClient } from '@/components/siswa/SiswaJurnalClient'

export default async function SiswaJurnalPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: siswaData } = await supabase
    .from('siswa')
    .select('id, nama, nis')
    .eq('user_id', user!.id)
    .single()

  if (!siswaData) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">Data siswa tidak ditemukan. Hubungi admin.</p>
    </div>
  )

  // Cek apakah siswa punya magang aktif
  const { data: magangAktif } = await supabase
    .from('magang')
    .select('id')
    .eq('siswa_id', siswaData.id)
    .eq('status', 'aktif')
    .single()

  const [
    { data: jurnalList },
    { count: totalJurnal },
    { count: totalDisetujui },
    { count: totalMenunggu },
    { count: totalDitolak },
  ] = await Promise.all([
    supabase.from('jurnal')
      .select('*')
      .eq('siswa_id', siswaData.id)
      .order('tanggal', { ascending: false }),
    supabase.from('jurnal').select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id),
    supabase.from('jurnal').select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id).eq('status', 'disetujui'),
    supabase.from('jurnal').select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id).eq('status', 'menunggu'),
    supabase.from('jurnal').select('*', { count: 'exact', head: true })
      .eq('siswa_id', siswaData.id).eq('status', 'ditolak'),
  ])

  return (
    <SiswaJurnalClient
      jurnalList={jurnalList ?? []}
      siswaId={siswaData.id}
      magangId={magangAktif?.id ?? null}
      hasMagangAktif={!!magangAktif}
      stats={{
        total: totalJurnal ?? 0,
        disetujui: totalDisetujui ?? 0,
        menunggu: totalMenunggu ?? 0,
        ditolak: totalDitolak ?? 0,
      }}
    />
  )
}