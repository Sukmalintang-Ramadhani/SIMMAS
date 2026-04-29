'use client'
import { useState } from 'react'
import { Search, GraduationCap, MapPin, Phone, Clock, CheckCircle, Send, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils'

interface Props {
  siswaData: any
  magangList: any[]
  dudiList: any[]
  daftarDudiIds: Set<string>
  magangAktif: any | null
  totalPending: number
}

const MAX_PENDING = 3

export function SiswaMagangClient({
  siswaData,
  magangList,
  dudiList,
  daftarDudiIds,
  magangAktif,
  totalPending,
}: Props) {
  const [activeTab, setActiveTab] = useState<'status' | 'cari'>('status')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState<string | null>(null)
  const [showGuruModal, setShowGuruModal] = useState(false)
  const [selectedGuru, setSelectedGuru] = useState<any>(null)
  const [guruList, setGuruList] = useState<any[]>([])
  const [loadingGuru, setLoadingGuru] = useState(false)
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [selectedDudi, setSelectedDudi] = useState<any>(null)
  const supabase = createClient()
  const router = useRouter()

  const filteredDudi = dudiList.filter(d =>
    !search ||
    d.nama_perusahaan.toLowerCase().includes(search.toLowerCase()) ||
    d.alamat?.toLowerCase().includes(search.toLowerCase())
  )

  // Apakah siswa masih bisa daftar
  const bisaDaftar = !magangAktif && totalPending < MAX_PENDING

  async function openConfirm(dudi: any) {
    if (!bisaDaftar) return
    setSelectedDudi(dudi)
    setSelectedGuru(null)

    setLoadingGuru(true)
    const { data } = await supabase
      .from('guru')
      .select('id, nama, nip, mata_pelajaran, email')
      .eq('status', 'aktif')
    setGuruList(data ?? [])
    setLoadingGuru(false)
    setShowGuruModal(true)
  }

  async function handleDaftar() {
    if (!selectedDudi || !bisaDaftar) return
    setLoading(selectedDudi.id)

    const { error } = await supabase.from('magang').insert({
      siswa_id: siswaData.id,
      dudi_id: selectedDudi.id,
      guru_id: selectedGuru?.id ?? null,
      status: 'pending',
    })

    if (error) {
      showToast.error('Gagal mendaftar. Coba lagi.')
      setLoading(null)
      setShowConfirmModal(false)
      return
    }

    showToast.success('Pendaftaran berhasil! Menunggu konfirmasi.')
    setShowGuruModal(false)
    setSelectedDudi(null)
    setSelectedGuru(null)
    setLoading(null)
    router.refresh()
  }

  function getDudiButtonState(dudi: any) {
    const sudahDaftar = daftarDudiIds.has(dudi.id)
    const magangDiSini = magangList.find(m => m.dudi_id === dudi.id)

    if (magangDiSini?.status === 'aktif') {
      return { label: 'Sedang Aktif', disabled: true, className: 'bg-emerald-500 text-white cursor-not-allowed opacity-70' }
    }
    if (magangDiSini?.status === 'pending') {
      return { label: 'Menunggu Konfirmasi', disabled: true, className: 'bg-yellow-100 text-yellow-700 border border-yellow-200 cursor-not-allowed' }
    }
    if (magangDiSini?.status === 'selesai') {
      return { label: 'Sudah Selesai', disabled: true, className: 'bg-blue-100 text-blue-700 cursor-not-allowed opacity-70' }
    }
    if (!bisaDaftar) {
      return { label: 'Daftar', disabled: true, className: 'bg-primary/50 text-primary-foreground cursor-not-allowed' }
    }
    return { label: 'Daftar', disabled: false, className: 'bg-primary hover:bg-primary/90 text-primary-foreground' }
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-linear-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="relative z-10">
          <h1 className="text-xl sm:text-2xl font-bold">Magang Siswa</h1>
          <p className="text-blue-100 mt-1 text-sm">
            Cari tempat magang dan pantau status pendaftaran Anda
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-muted/50 rounded-xl p-1 w-fit">
        <button
          onClick={() => setActiveTab('status')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'status'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Clock size={15} /> Status Magang Saya
        </button>
        <button
          onClick={() => setActiveTab('cari')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            activeTab === 'cari'
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          <Search size={15} /> Cari Tempat Magang
        </button>
      </div>

      {/* Tab: Status Magang */}
      {activeTab === 'status' && (
        <div className="space-y-4">
          {/* Info Siswa */}
          <Card className="border border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{siswaData.nama} • {siswaData.nis}</p>
                  <p className="text-sm text-muted-foreground">{siswaData.kelas} • {siswaData.jurusan}</p>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${totalPending >= MAX_PENDING ? 'text-destructive' : 'text-primary'}`}>
                    {totalPending}/{MAX_PENDING}
                  </p>
                  <p className="text-xs text-muted-foreground">Pendaftaran Pending</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Riwayat Pendaftaran */}
          <div>
            <h2 className="font-semibold mb-3">Riwayat Pendaftaran</h2>
            {magangList.length === 0 ? (
              <Card className="border border-border">
                <CardContent className="py-12 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                    <GraduationCap size={28} className="text-muted-foreground/40" />
                  </div>
                  <p className="font-medium text-muted-foreground">Belum Ada Riwayat</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Anda belum mendaftar ke tempat magang manapun.
                  </p>
                  <Button
                    size="sm"
                    className="mt-4 gap-2"
                    onClick={() => setActiveTab('cari')}
                  >
                    <Search size={14} /> Cari Tempat Magang
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {magangList.map((m: any) => (
                  <Card key={m.id} className="border border-border">
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                            <GraduationCap size={18} className="text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold truncate">{m.nama_perusahaan}</p>
                            {m.alamat_dudi && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                                <MapPin size={10} />
                                <span className="truncate">{m.alamat_dudi}</span>
                              </div>
                            )}
                            {m.tanggal_mulai && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                                <Clock size={10} />
                                <span>{formatDate(m.tanggal_mulai)} - {formatDate(m.tanggal_selesai)}</span>
                              </div>
                            )}
                            {m.nama_guru && (
                              <p className="text-xs text-muted-foreground mt-0.5">
                                Pembimbing: {m.nama_guru}
                              </p>
                            )}
                          </div>
                        </div>
                        <span className={`shrink-0 inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(m.status)}`}>
                          {getStatusLabel(m.status)}
                        </span>
                      </div>
                      {m.nilai != null && (
                        <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">Nilai Akhir</span>
                          <span className="font-bold text-primary text-lg">{m.nilai}</span>
                        </div>
                      )}
                      {m.catatan_guru && (
                        <div className="mt-3 pt-3 border-t border-border">
                          <p className="text-xs text-muted-foreground italic">
                            Catatan Guru: {m.catatan_guru}
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab: Cari Tempat Magang */}
      {activeTab === 'cari' && (
        <div className="space-y-4">
          {/* Info Pendaftaran */}
          <Card className="border border-blue-100 bg-blue-50/50 dark:bg-blue-900/10 dark:border-blue-900/30">
            <CardContent className="p-4">
              <p className="font-semibold text-blue-700 dark:text-blue-400 mb-2">Informasi Pendaftaran</p>
              <ul className="space-y-1 text-sm text-blue-600 dark:text-blue-300">
                <li>• Maksimal {MAX_PENDING} pendaftaran dengan status pending.</li>
                <li>• Pendaftaran langsung masuk ke sistem magang (menunggu konfirmasi).</li>
                <li>• Saat ini: <strong>{totalPending}/{MAX_PENDING}</strong> pending.</li>
              </ul>
              {magangAktif && (
                <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-600 dark:text-blue-300">
                    ⚠️ Anda sedang aktif magang di <strong>{magangAktif.nama_perusahaan}</strong>.
                    Tidak bisa mendaftar tempat lain selama masa kontrak belum selesai.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Search */}
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Cari perusahaan atau lokasi..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>

          {/* DUDI List */}
          <div className="space-y-3">
            {filteredDudi.length === 0 ? (
              <Card className="border border-border">
                <CardContent className="py-8 text-center text-muted-foreground">
                  Tidak ada perusahaan yang ditemukan
                </CardContent>
              </Card>
            ) : filteredDudi.map((d: any) => {
              const btnState = getDudiButtonState(d)
              return (
                <Card key={d.id} className="border border-border hover:border-primary/30 transition-colors">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-base">{d.nama_perusahaan}</p>
                        {d.alamat && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                            <MapPin size={12} />
                            <span>{d.alamat}</span>
                          </div>
                        )}
                        {d.telepon && (
                          <div className="flex items-center gap-1 text-sm text-muted-foreground mt-0.5">
                            <Phone size={12} />
                            <span>{d.telepon}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      className={`w-full py-2.5 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all ${btnState.className}`}
                      disabled={btnState.disabled || loading === d.id}
                      onClick={() => !btnState.disabled && openConfirm(d)}
                    >
                      {loading === d.id ? (
                        'Mendaftar...'
                      ) : btnState.label === 'Menunggu Konfirmasi' ? (
                        <><Clock size={14} /> {btnState.label}</>
                      ) : btnState.label === 'Daftar' ? (
                        <><Send size={14} /> {btnState.label}</>
                      ) : btnState.label === 'Sedang Aktif' ? (
                        <><CheckCircle size={14} /> {btnState.label}</>
                      ) : btnState.label}
                    </button>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}

      {/* Modal Pilih Guru Pembimbing */}
      {showGuruModal && selectedDudi && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-md max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-border shrink-0">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <GraduationCap size={16} className="text-primary" />
                </div>
                <h3 className="text-lg font-semibold">Pilih Guru Pembimbing</h3>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => { setShowGuruModal(false); setSelectedDudi(null) }}
              >
                <X size={18} />
              </Button>
            </div>

            <div className="p-6 shrink-0">
              <p className="text-sm text-muted-foreground">
                Pilih guru pembimbing yang akan mendampingi Anda selama magang di{' '}
                <strong className="text-foreground">{selectedDudi.nama_perusahaan}</strong>
              </p>
            </div>

            <div className="flex-1 overflow-y-auto px-6 pb-2 space-y-2">
              {loadingGuru ? (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  Memuat data guru...
                </div>
              ) : guruList.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-sm">
                  Tidak ada guru aktif
                </div>
              ) : guruList.map((g: any) => (
                <button
                  key={g.id}
                  onClick={() => setSelectedGuru(g)}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all ${
                    selectedGuru?.id === g.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/30 hover:bg-muted/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="text-primary font-bold text-sm">{g.nama.charAt(0)}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{g.nama}</p>
                      {g.nip && <p className="text-xs text-muted-foreground">NIP: {g.nip}</p>}
                      {g.mata_pelajaran && (
                        <p className="text-xs text-muted-foreground">
                          Mata Pelajaran: {g.mata_pelajaran}
                        </p>
                      )}
                      {g.email && <p className="text-xs text-muted-foreground">{g.email}</p>}
                    </div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-6 border-t border-border shrink-0 space-y-3">
              <p className="text-xs text-muted-foreground text-center">
                Sisa kuota: <strong>{MAX_PENDING - totalPending - 1}/{MAX_PENDING}</strong> setelah pendaftaran ini
              </p>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setShowGuruModal(false); setSelectedDudi(null) }}
                >
                  Batal
                </Button>
                <Button
                  className="flex-1 gap-2"
                  onClick={handleDaftar}
                  disabled={!selectedGuru || !!loading}
                >
                  <Send size={14} />
                  {loading ? 'Mendaftar...' : 'Daftar'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}