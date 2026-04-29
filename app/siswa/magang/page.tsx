import { createClient } from '@/lib/supabase/server'
import { SiswaMagangClient } from '@/components/siswa/SiswaMagangClient'

export default async function SiswaMagangPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: siswaData } = await supabase
    .from('siswa')
    .select('id, nama, nis, kelas, jurusan')
    .eq('user_id', user!.id)
    .single()

  if (!siswaData) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground">Data siswa tidak ditemukan. Hubungi admin.</p>
    </div>
  )

  // Ambil semua magang siswa
  const { data: magangList } = await supabase
    .from('v_magang_detail')
    .select('*')
    .eq('siswa_id', siswaData.id)
    .order('created_at', { ascending: false })

  // Cek apakah siswa sedang aktif magang
  const magangAktif = magangList?.find(m => m.status === 'aktif')

  // Hitung pending
  const totalPending = magangList?.filter(m => m.status === 'pending').length ?? 0

  // Ambil semua DUDI aktif untuk cari tempat magang
  const { data: dudiList } = await supabase
    .from('dudi')
    .select('*')
    .eq('status', 'aktif')
    .order('nama_perusahaan')

  // Tandai DUDI yang sudah didaftar
  const daftarDudiIds = new Set(magangList?.map(m => m.dudi_id) ?? [])

  return (
    <SiswaMagangClient
      siswaData={siswaData}
      magangList={magangList ?? []}
      dudiList={dudiList ?? []}
      daftarDudiIds={daftarDudiIds}
      magangAktif={magangAktif ?? null}
      totalPending={totalPending}
    />
  )
}