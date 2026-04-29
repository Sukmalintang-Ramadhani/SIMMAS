'use client'
import { useState } from 'react'
import { Search, CheckCircle, XCircle, Filter, BookOpen } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils'

interface Props {
  jurnalList: any[]
  stats: { total: number; disetujui: number; menunggu: number; ditolak: number }
}

export function ApprovalJurnalClient({ jurnalList, stats }: Props) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showFilter, setShowFilter] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [selectedJurnal, setSelectedJurnal] = useState<any>(null)
  const [catatan, setCatatan] = useState('')
  const [actionType, setActionType] = useState<'approve' | 'reject' | null>(null)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const perPage = 10
  const supabase = createClient()
  const router = useRouter()

  const filtered = jurnalList.filter(j => {
    const matchSearch = !search ||
      j.kegiatan?.toLowerCase().includes(search.toLowerCase()) ||
      j.kendala?.toLowerCase().includes(search.toLowerCase()) ||
      j.nama_siswa?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || j.status === filterStatus
    return matchSearch && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  function openApprove(jurnal: any) {
    setSelectedJurnal(jurnal)
    setCatatan('')
    setActionType('approve')
    setShowModal(true)
  }

  function openReject(jurnal: any) {
    setSelectedJurnal(jurnal)
    setCatatan('')
    setActionType('reject')
    setShowModal(true)
  }

  async function handleAction(e: React.FormEvent) {
    e.preventDefault()
    if (!selectedJurnal || !actionType) return

    // Catatan wajib kalau ditolak
    if (actionType === 'reject' && !catatan.trim()) {
      showToast.error('Catatan wajib diisi jika jurnal ditolak!')
      return
    }

    setLoading(true)

    const { error } = await supabase
      .from('jurnal')
      .update({
        status: actionType === 'approve' ? 'disetujui' : 'ditolak',
        catatan_guru: catatan.trim() || null,
        approved_by: (await supabase.auth.getUser()).data.user?.id,
        approved_at: new Date().toISOString(),
      })
      .eq('id', selectedJurnal.id)

    if (error) {
      showToast.error('Gagal memproses jurnal')
      setLoading(false)
      return
    }

    showToast.success(
      actionType === 'approve'
        ? 'Jurnal berhasil disetujui!'
        : 'Jurnal ditolak.'
    )

    setShowModal(false)
    setSelectedJurnal(null)
    setCatatan('')
    setActionType(null)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Approval Jurnal</h1>
        <p className="text-muted-foreground mt-1">Review dan validasi jurnal harian siswa bimbingan</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Jurnal', value: stats.total, color: 'text-foreground', sub: 'Jurnal yang telah dibuat' },
          { label: 'Disetujui', value: stats.disetujui, color: 'text-emerald-500', sub: 'Jurnal disetujui guru' },
          { label: 'Menunggu', value: stats.menunggu, color: 'text-orange-500', sub: 'Belum diverifikasi' },
          { label: 'Ditolak', value: stats.ditolak, color: 'text-destructive', sub: 'Perlu diperbaiki' },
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
            <div className="flex items-center gap-2">
              <BookOpen size={18} className="text-primary" />
              <h2 className="font-semibold">Riwayat Jurnal</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari kegiatan atau kendala..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              <Button
                variant="outline"
                className="gap-2"
                onClick={() => setShowFilter(!showFilter)}
              >
                <Filter size={14} /> Tampilkan Filter
              </Button>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Tampilkan:</span>
                <span className="border border-border rounded px-2 py-1">{perPage}</span>
                <span>per halaman</span>
              </div>
            </div>
          </div>

          {/* Filter */}
          {showFilter && (
            <div className="mb-4 p-3 rounded-lg border border-border bg-muted/30 flex flex-wrap gap-3">
              <select
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={filterStatus}
                onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
              >
                <option value="">Semua Status</option>
                <option value="menunggu">Menunggu</option>
                <option value="disetujui">Disetujui</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>
          )}

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {['Tanggal', 'Kegiatan & Kendala', 'Siswa', 'Status', 'Feedback Guru', 'Aksi'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-12 text-center">
                      <BookOpen size={32} className="mx-auto mb-2 text-muted-foreground/30" />
                      <p className="text-muted-foreground">Belum ada jurnal</p>
                    </td>
                  </tr>
                ) : paginated.map((j: any) => (
                  <tr key={j.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-muted-foreground">
                      {formatDate(j.tanggal)}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <p className="font-medium text-sm line-clamp-2">{j.kegiatan}</p>
                      {j.kendala && (
                        <p className="text-xs text-orange-500 mt-0.5 line-clamp-1">
                          Kendala: {j.kendala}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {j.nama_siswa?.charAt(0)}
                        </div>
                        <span className="text-sm">{j.nama_siswa}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(j.status)}`}>
                        {getStatusLabel(j.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      {j.catatan_guru ? (
                        <p className="text-xs text-muted-foreground line-clamp-2">{j.catatan_guru}</p>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {j.status === 'menunggu' && (
                        <div className="flex items-center gap-1">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 text-xs h-8"
                            onClick={() => openApprove(j)}
                          >
                            <CheckCircle size={13} /> Setujui
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            className="gap-1 text-xs h-8"
                            onClick={() => openReject(j)}
                          >
                            <XCircle size={13} /> Tolak
                          </Button>
                        </div>
                      )}
                      {j.status !== 'menunggu' && (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
            <p className="text-sm text-muted-foreground">
              Menampilkan {paginated.length} dari {filtered.length} jurnal
            </p>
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

      {/* Modal Approve / Reject */}
      {showModal && selectedJurnal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h3 className="text-lg font-semibold">
                {actionType === 'approve' ? '✅ Setujui Jurnal' : '❌ Tolak Jurnal'}
              </h3>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => { setShowModal(false); setSelectedJurnal(null) }}
              >
                ✕
              </Button>
            </div>
            <form onSubmit={handleAction} className="p-6 space-y-4">
              {/* Info jurnal */}
              <div className="bg-muted/50 rounded-lg p-3 space-y-1 text-sm">
                <p><span className="text-muted-foreground">Siswa:</span> <strong>{selectedJurnal.nama_siswa}</strong></p>
                <p><span className="text-muted-foreground">Tanggal:</span> {formatDate(selectedJurnal.tanggal)}</p>
                <p><span className="text-muted-foreground">Kegiatan:</span> {selectedJurnal.kegiatan}</p>
                {selectedJurnal.kendala && (
                  <p><span className="text-muted-foreground">Kendala:</span> <span className="text-orange-500">{selectedJurnal.kendala}</span></p>
                )}
              </div>

              {/* Catatan */}
              <div className="space-y-2">
                <Label>
                  Catatan Guru{' '}
                  {actionType === 'reject' ? (
                    <span className="text-destructive text-xs">* wajib diisi</span>
                  ) : (
                    <span className="text-muted-foreground text-xs">(opsional)</span>
                  )}
                </Label>
                <textarea
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  rows={3}
                  placeholder={
                    actionType === 'reject'
                      ? 'Berikan alasan penolakan jurnal...'
                      : 'Tambahkan catatan untuk siswa (opsional)...'
                  }
                  value={catatan}
                  onChange={e => setCatatan(e.target.value)}
                  required={actionType === 'reject'}
                />
              </div>

              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1"
                  onClick={() => { setShowModal(false); setSelectedJurnal(null) }}
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  className={`flex-1 gap-1 ${actionType === 'approve' ? 'bg-emerald-600 hover:bg-emerald-700' : 'bg-destructive hover:bg-destructive/90'}`}
                  disabled={loading}
                >
                  {loading ? 'Memproses...' : actionType === 'approve' ? (
                    <><CheckCircle size={15} /> Setujui</>
                  ) : (
                    <><XCircle size={15} /> Tolak</>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}