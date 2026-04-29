import { createClient } from '@/lib/supabase/server'
import { SiswaDashboardClient } from '@/components/siswa/SiswaDashboardClient'

export default async function SiswaDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user!.id)
    .single()

  const { data: siswaData } = await supabase
    .from('siswa')
    .select('*, guru(nama)')
    .eq('user_id', user!.id)
    .single()

  let magangData = null
  let jurnalTerbaru: any[] = []
  let stats = { total: 0, disetujui: 0, pending: 0, ditolak: 0 }

  if (siswaData) {
    const { data: magang } = await supabase
      .from('v_magang_detail')
      .select('*')
      .eq('siswa_id', siswaData.id)
      .eq('status', 'aktif')
      .single()

    magangData = magang

    const [
      { data: jurnal },
      { count: totalJurnal },
      { count: totalDisetujui },
      { count: totalPending },
      { count: totalDitolak },
    ] = await Promise.all([
      supabase.from('jurnal')
        .select('*')
        .eq('siswa_id', siswaData.id)
        .order('created_at', { ascending: false })
        .limit(5),
      supabase.from('jurnal').select('*', { count: 'exact', head: true })
        .eq('siswa_id', siswaData.id),
      supabase.from('jurnal').select('*', { count: 'exact', head: true })
        .eq('siswa_id', siswaData.id).eq('status', 'disetujui'),
      supabase.from('jurnal').select('*', { count: 'exact', head: true })
        .eq('siswa_id', siswaData.id).eq('status', 'menunggu'),
      supabase.from('jurnal').select('*', { count: 'exact', head: true })
        .eq('siswa_id', siswaData.id).eq('status', 'ditolak'),
    ])

    jurnalTerbaru = jurnal ?? []
    stats = {
      total: totalJurnal ?? 0,
      disetujui: totalDisetujui ?? 0,
      pending: totalPending ?? 0,
      ditolak: totalDitolak ?? 0,
    }
  }

  return (
    <SiswaDashboardClient
      profile={profile}
      siswaData={siswaData}
      magangData={magangData}
      jurnalTerbaru={jurnalTerbaru}
      stats={stats}
    />
  )
}