'use client'
import { useState } from 'react'
import { Search, CheckCircle, XCircle, Award, Filter, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils'

interface Props {
  magangList: any[]
  guruId: string
  stats: { totalSiswa: number; magangAktif: number; pending: number; rataRataNilai: number }
}

export function GuruMagangClient({ magangList, guruId, stats }: Props) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showFilter, setShowFilter] = useState(false)
  const [showNilaiModal, setShowNilaiModal] = useState(false)
  const [showTinjauModal, setShowTinjauModal] = useState(false)
  const [selectedMagang, setSelectedMagang] = useState<any>(null)
  const [nilai, setNilai] = useState('')
  const [catatanNilai, setCatatanNilai] = useState('')
  const [loading, setLoading] = useState(false)
  const [tinjauForm, setTinjauForm] = useState({
    keputusan: 'aktif',
    tanggal_mulai: new Date().toISOString().split('T')[0],
    tanggal_selesai: '',
    catatan: '',
  })
  const [page, setPage] = useState(1)
  const perPage = 10
  const supabase = createClient()
  const router = useRouter()

  const filtered = magangList.filter(m => {
    const matchSearch = !search ||
      m.nama_siswa?.toLowerCase().includes(search.toLowerCase()) ||
      m.nama_perusahaan?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || m.status === filterStatus
    return matchSearch && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  // Approve magang (pending → aktif)
  async function handleApprove() {
    if (!selectedMagang) return
    setLoading(true)

    const updateData: any = {
      status: tinjauForm.keputusan,
      approved_at: new Date().toISOString(),
      catatan_guru: tinjauForm.catatan || null,
    }

    if (tinjauForm.keputusan === 'aktif') {
      updateData.tanggal_mulai = tinjauForm.tanggal_mulai || null
      updateData.tanggal_selesai = tinjauForm.tanggal_selesai || null
    }

    const { error } = await supabase
      .from('magang')
      .update(updateData)
      .eq('id', selectedMagang.id)

    if (error) { showToast.error('Gagal memproses pendaftaran'); setLoading(false); return }

    showToast.success(
      tinjauForm.keputusan === 'aktif'
        ? 'Magang berhasil disetujui!'
        : 'Pendaftaran magang ditolak.'
    )
    setShowTinjauModal(false)
    setSelectedMagang(null)
    setLoading(false)
    router.refresh()
  }

  // Tandai selesai
  async function handleSelesai(magang: any) {
    setLoading(true)
    const { error } = await supabase
      .from('magang')
      .update({ status: 'selesai' })
      .eq('id', magang.id)

    if (error) { showToast.error('Gagal menandai selesai'); setLoading(false); return }
    showToast.success('Magang ditandai selesai!')
    setLoading(false)
    router.refresh()
  }

  // Beri nilai
  async function handleBeriNilai(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedMagang) return
    const nilaiNum = parseInt(nilai)
    if (nilaiNum < 0 || nilaiNum > 100) {
      showToast.error('Nilai harus antara 0 - 100')
      return
    }
    setLoading(true)
    const { error } = await supabase
      .from('magang')
      .update({ nilai: nilaiNum, catatan_guru: catatanNilai })
      .eq('id', selectedMagang.id)

    if (error) { showToast.error('Gagal menyimpan nilai'); setLoading(false); return }
    showToast.success('Nilai berhasil disimpan!')
    setShowNilaiModal(false)
    setSelectedMagang(null)
    setNilai('')
    setCatatanNilai('')
    setLoading(false)
    router.refresh()
  }

  function getActionButton(m: any) {
    if (m.status === 'pending') {
      return (
        <Button
          size="sm"
          className="bg-orange-500 hover:bg-orange-600 text-white gap-1 text-xs"
          onClick={() => { setSelectedMagang(m); setShowTinjauModal(true) }}
        >
          🔍 Tinjau
        </Button>
      )
    }
    if (m.status === 'aktif') {
      return (
        <Button
          size="sm"
          className="bg-primary hover:bg-primary/90 text-white gap-1 text-xs"
          onClick={() => handleSelesai(m)}
          disabled={loading}
        >
          <CheckCircle size={13} /> Selesai
        </Button>
      )
    }
    if (m.status === 'selesai') {
      return (
        <Button
          size="sm"
          className="bg-purple-600 hover:bg-purple-700 text-white gap-1 text-xs"
          onClick={() => {
            setSelectedMagang(m)
            setNilai(m.nilai?.toString() ?? '')
            setCatatanNilai(m.catatan_guru ?? '')
            setShowNilaiModal(true)
          }}
        >
          <Award size={13} /> Nilai
        </Button>
      )
    }
    return null
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Manajemen Siswa Magang</h1>
        <p className="text-muted-foreground mt-1">Kelola magang, tinjau pendaftaran, dan beri nilai siswa bimbingan</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Siswa', sub: 'Siswa bimbingan', value: stats.totalSiswa, color: 'text-foreground' },
          { label: 'Magang Aktif', sub: 'Sedang berlangsung', value: stats.magangAktif, color: 'text-emerald-500' },
          { label: 'Pending', sub: 'Menunggu approval', value: stats.pending, color: 'text-orange-500' },
          { label: 'Rata-rata Nilai', sub: '0 siswa selesai', value: stats.rataRataNilai, color: 'text-primary' },
        ].map((s, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm font-medium text-foreground mt-1">{s.label}</p>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table */}
      <Card className="border border-border">
        <CardContent className="p-4 sm:p-6">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4 justify-between">
            <h2 className="font-semibold">Daftar Magang Siswa Bimbingan</h2>
            <div className="flex gap-2">
              <div className="relative flex-1 sm:w-72">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari siswa atau DUDI..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  className="pl-9"
                />
              </div>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setShowFilter(!showFilter)}
              >
                <Filter size={14} /> Tampilkan Filter
              </Button>
            </div>
          </div>

          {/* Filter dropdown */}
          {showFilter && (
            <div className="mb-4 p-3 rounded-lg border border-border bg-muted/30">
              <select
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={filterStatus}
                onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
              >
                <option value="">Semua Status</option>
                <option value="pending">Menunggu Konfirmasi</option>
                <option value="aktif">Aktif</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </select>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {['Siswa', 'DUDI', 'Periode', 'Status', 'Nilai', 'Aksi'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">
                      Tidak ada data magang
                    </td>
                  </tr>
                ) : paginated.map((m: any) => (
                  <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-medium whitespace-nowrap">{m.nama_siswa}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <span className="text-xs">🏢</span>
                        <span className="whitespace-nowrap">{m.nama_perusahaan}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap text-xs">
                      {m.tanggal_mulai ? (
                        <div className="flex items-center gap-1">
                          <span>📅</span>
                          <span>{formatDate(m.tanggal_mulai)} - {formatDate(m.tanggal_selesai)}</span>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(m.status)}`}>
                        {getStatusLabel(m.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {m.nilai != null ? (
                        <span className="font-semibold text-foreground">{m.nilai}</span>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3">
                      {getActionButton(m)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Tampilkan</span>
              <span className="border border-border rounded px-2 py-1">{perPage}</span>
              <span>data</span>
            </div>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(1)} disabled={page === 1}>«</Button>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>‹</Button>
              <span className="text-sm px-3">Halaman {page} dari {totalPages || 1}</span>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages || totalPages === 0}>›</Button>
              <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setPage(totalPages)} disabled={page === totalPages || totalPages === 0}>»</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Modal Tinjau (Approve/Tolak) */}
      {/* Modal Tinjau */}
      {showTinjauModal && selectedMagang && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <div>
                <h3 className="text-lg font-semibold">Tinjau Pendaftaran</h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Atur status dan periode magang untuk siswa{' '}
                  <strong>{selectedMagang.nama_siswa}</strong>
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => { setShowTinjauModal(false); setSelectedMagang(null) }}
              >
                <X size={18} />
              </Button>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Keputusan / Status</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={tinjauForm.keputusan}
                  onChange={e => setTinjauForm({ ...tinjauForm, keputusan: e.target.value })}
                >
                  <option value="aktif">Setujui (Aktif)</option>
                  <option value="dibatalkan">Tolak</option>
                </select>
              </div>

              {tinjauForm.keputusan === 'aktif' && (
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>Tanggal Mulai</Label>
                    <Input
                      type="date"
                      value={tinjauForm.tanggal_mulai}
                      onChange={e => setTinjauForm({ ...tinjauForm, tanggal_mulai: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tanggal Selesai</Label>
                    <Input
                      type="date"
                      value={tinjauForm.tanggal_selesai}
                      onChange={e => setTinjauForm({ ...tinjauForm, tanggal_selesai: e.target.value })}
                    />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label>
                  Catatan Tambahan{' '}
                  <span className="text-muted-foreground text-xs">(opsional)</span>
                </Label>
                <textarea
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                  rows={3}
                  placeholder="Opsional: Catatan untuk siswa..."
                  value={tinjauForm.catatan}
                  onChange={e => setTinjauForm({ ...tinjauForm, catatan: e.target.value })}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setShowTinjauModal(false); setSelectedMagang(null) }}
                >
                  Batal
                </Button>
                <Button
                  className="flex-1"
                  onClick={handleApprove}
                  disabled={loading}
                >
                  {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Nilai */}
      {showNilaiModal && selectedMagang && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h3 className="text-lg font-semibold">Beri Nilai Magang</h3>
              <Button variant="ghost" size="icon" onClick={() => { setShowNilaiModal(false); setSelectedMagang(null) }}>
                ✕
              </Button>
            </div>
            <form onSubmit={handleBeriNilai} className="p-6 space-y-4">
              <div className="bg-muted/50 rounded-lg p-3 text-sm">
                <p className="font-medium">{selectedMagang.nama_siswa}</p>
                <p className="text-muted-foreground">{selectedMagang.nama_perusahaan}</p>
              </div>
              <div className="space-y-2">
                <Label>Nilai (0 - 100)</Label>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="85"
                  value={nilai}
                  onChange={e => setNilai(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Catatan Guru <span className="text-muted-foreground text-xs">(opsional)</span></Label>
                <textarea
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none"
                  rows={3}
                  placeholder="Catatan untuk siswa..."
                  value={catatanNilai}
                  onChange={e => setCatatanNilai(e.target.value)}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => { setShowNilaiModal(false); setSelectedMagang(null) }}>
                  Batal
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'Menyimpan...' : 'Simpan Nilai'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}