import { createClient } from '@/lib/supabase/server'
import { GuruDashboardClient } from '@/components/guru/GuruDashboardClient'

export default async function GuruDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: guruData } = await supabase
    .from('guru')
    .select('id')
    .eq('user_id', user!.id)
    .single()

  if (!guruData) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <p className="text-muted-foreground">Data guru tidak ditemukan.</p>
          <p className="text-sm text-muted-foreground mt-1">Hubungi admin untuk menghubungkan akun Anda.</p>
        </div>
      </div>
    )
  }

  const guruId = guruData.id

  const [
    { data: magangList },
    { count: totalSiswa },
    { count: siswaMagang },
    { data: logbookTerbaru },
    { data: dudiAktif },
  ] = await Promise.all([
    supabase.from('v_magang_detail').select('*')
      .eq('guru_id', guruId)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('siswa').select('*', { count: 'exact', head: true })
      .eq('guru_id', guruId),
    supabase.from('magang').select('*', { count: 'exact', head: true })
      .eq('guru_id', guruId)
      .eq('status', 'aktif'),
    supabase.from('v_jurnal_detail').select('*')
      .eq('guru_id', guruId)
      .order('created_at', { ascending: false })
      .limit(5),
    supabase.from('dudi').select('id, nama_perusahaan, alamat')
      .eq('status', 'aktif')
      .limit(5),
  ])

  // Hitung logbook hari ini
  const today = new Date().toISOString().split('T')[0]
  const { count: logbookHariIni } = await supabase
    .from('jurnal')
    .select('*, magang!inner(guru_id)', { count: 'exact', head: true })
    .eq('magang.guru_id', guruId)
    .eq('tanggal', today)

  // Hitung siswa per DUDI
  const dudiWithCount = await Promise.all(
    (dudiAktif ?? []).map(async (d) => {
      const { count } = await supabase
        .from('magang')
        .select('*', { count: 'exact', head: true })
        .eq('dudi_id', d.id)
        .eq('guru_id', guruId)
        .eq('status', 'aktif')
      return { ...d, siswa_count: count ?? 0 }
    })
  )

  return (
    <GuruDashboardClient
      stats={{
        totalSiswa: totalSiswa ?? 0,
        siswaMagang: siswaMagang ?? 0,
        logbookHariIni: logbookHariIni ?? 0,
      }}
      magangTerbaru={magangList ?? []}
      logbookTerbaru={logbookTerbaru ?? []}
      dudiAktif={dudiWithCount}
    />
  )
}