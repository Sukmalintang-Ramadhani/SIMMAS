import { createClient } from '@/lib/supabase/server'
import { GuruMagangClient } from '@/components/guru/GuruMagangClient'

export default async function GuruMagangPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: guruData } = await supabase
    .from('guru')
    .select('id')
    .eq('user_id', user!.id)
    .single()

  if (!guruData) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">Data guru tidak ditemukan. Hubungi admin.</p>
    </div>
  )

  const [
    { data: magangList },
    { count: totalSiswa },
    { count: magangAktif },
    { count: pending },
  ] = await Promise.all([
    supabase.from('v_magang_detail').select('*')
      .eq('guru_id', guruData.id)
      .order('created_at', { ascending: false }),
    supabase.from('siswa').select('*', { count: 'exact', head: true })
      .eq('guru_id', guruData.id),
    supabase.from('magang').select('*', { count: 'exact', head: true })
      .eq('guru_id', guruData.id).eq('status', 'aktif'),
    supabase.from('magang').select('*', { count: 'exact', head: true })
      .eq('guru_id', guruData.id).eq('status', 'pending'),
  ])

  // Rata-rata nilai
  const { data: nilaiData } = await supabase
    .from('magang')
    .select('nilai')
    .eq('guru_id', guruData.id)
    .eq('status', 'selesai')
    .not('nilai', 'is', null)

  const rataRataNilai = nilaiData && nilaiData.length > 0
    ? Math.round(nilaiData.reduce((acc, m) => acc + (m.nilai ?? 0), 0) / nilaiData.length)
    : 0

  return (
    <GuruMagangClient
      magangList={magangList ?? []}
      guruId={guruData.id}
      stats={{
        totalSiswa: totalSiswa ?? 0,
        magangAktif: magangAktif ?? 0,
        pending: pending ?? 0,
        rataRataNilai,
      }}
    />
  )
}