'use client'
import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, Filter, BookOpen, AlertCircle } from 'lucide-react'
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
  siswaId: string
  magangId: string | null
  hasMagangAktif: boolean
  stats: { total: number; disetujui: number; menunggu: number; ditolak: number }
}

const emptyForm = { tanggal: '', kegiatan: '', kendala: '' }

export function SiswaJurnalClient({ jurnalList, siswaId, magangId, hasMagangAktif, stats }: Props) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showFilter, setShowFilter] = useState(false)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editData, setEditData] = useState<any>(null)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const perPage = 10
  const supabase = createClient()
  const router = useRouter()

  const filtered = jurnalList.filter(j => {
    const matchSearch = !search ||
      j.kegiatan?.toLowerCase().includes(search.toLowerCase()) ||
      j.kendala?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || j.status === filterStatus
    return matchSearch && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  // Cek apakah sudah buat jurnal hari ini
  const today = new Date().toISOString().split('T')[0]
  const sudahJurnalHariIni = jurnalList.some(j => j.tanggal === today)

  function openAdd() {
    setForm({ ...emptyForm, tanggal: today })
    setEditData(null)
    setShowModal(true)
  }

  function openEdit(jurnal: any) {
    if (jurnal.status !== 'menunggu') {
      showToast.error('Hanya jurnal dengan status menunggu yang bisa diedit')
      return
    }
    setForm({
      tanggal: jurnal.tanggal,
      kegiatan: jurnal.kegiatan,
      kendala: jurnal.kendala ?? '',
    })
    setEditData(jurnal)
    setShowModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!hasMagangAktif || !magangId) {
      showToast.error('Anda tidak memiliki magang aktif!')
      return
    }
    setLoading(true)

    if (editData) {
      const { error } = await supabase
        .from('jurnal')
        .update({
          tanggal: form.tanggal,
          kegiatan: form.kegiatan,
          kendala: form.kendala || null,
          status: 'menunggu',
        })
        .eq('id', editData.id)

      if (error) { showToast.error('Gagal mengupdate jurnal'); setLoading(false); return }
      showToast.success('Jurnal berhasil diupdate!')
    } else {
      const { error } = await supabase
        .from('jurnal')
        .insert({
          magang_id: magangId,
          siswa_id: siswaId,
          tanggal: form.tanggal,
          kegiatan: form.kegiatan,
          kendala: form.kendala || null,
          status: 'menunggu',
        })

      if (error) { showToast.error('Gagal membuat jurnal'); setLoading(false); return }
      showToast.success('Jurnal berhasil dibuat!')
    }

    setShowModal(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setLoading(true)
    const { error } = await supabase.from('jurnal').delete().eq('id', deleteTarget.id)
    if (error) { showToast.error('Gagal menghapus jurnal'); setLoading(false); return }
    showToast.success('Jurnal berhasil dihapus!')
    setShowDeleteModal(false)
    setDeleteTarget(null)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Alert belum buat jurnal hari ini */}
      {hasMagangAktif && !sudahJurnalHariIni && (
        <div className="flex items-center justify-between gap-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <AlertCircle size={20} className="text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-orange-800 dark:text-orange-300">Jangan Lupa Jurnal Hari Ini!</p>
              <p className="text-sm text-orange-600 dark:text-orange-400 mt-0.5">
                Anda belum membuat jurnal untuk hari ini. Dokumentasikan kegiatan magang Anda sekarang.
              </p>
            </div>
          </div>
          <Button
            className="bg-orange-500 hover:bg-orange-600 text-white shrink-0"
            onClick={openAdd}
          >
            Buat Sekarang
          </Button>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Jurnal Harian</h1>
        <p className="text-muted-foreground mt-1">Catatan kegiatan magang harian Anda</p>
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
            <div className="mb-4 p-3 rounded-lg border border-border bg-muted/30">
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
                  {['Tanggal', 'Kegiatan & Kendala', 'Status', 'Feedback Guru', 'Aksi'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-12 text-center">
                      <BookOpen size={32} className="mx-auto mb-2 text-muted-foreground/30" />
                      <p className="text-muted-foreground font-medium">Belum ada jurnal</p>
                      <p className="text-sm text-muted-foreground">Mulai dokumentasikan kegiatan magang Anda</p>
                      {hasMagangAktif && (
                        <Button size="sm" className="mt-3 gap-2" onClick={openAdd}>
                          <Plus size={14} /> Buat Jurnal Pertama
                        </Button>
                      )}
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
                        <p className="text-xs text-orange-500 mt-0.5">Kendala: {j.kendala}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(j.status)}`}>
                        {getStatusLabel(j.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      {j.catatan_guru ? (
                        <p className="text-xs text-muted-foreground line-clamp-2 italic">{j.catatan_guru}</p>
                      ) : (
                        <span className="text-xs text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      {j.status === 'menunggu' && (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary"
                            onClick={() => openEdit(j)}
                          >
                            <Pencil size={14} />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive"
                            onClick={() => { setDeleteTarget(j); setShowDeleteModal(true) }}
                          >
                            <Trash2 size={14} />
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

      {/* FAB Button */}
      {hasMagangAktif && (
        <button
          onClick={openAdd}
          className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg flex items-center justify-center hover:bg-primary/90 transition-all hover:scale-105 z-40"
        >
          <Plus size={24} />
        </button>
      )}

      {/* Modal Tambah/Edit Jurnal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-semibold">
                {editData ? 'Edit Jurnal' : 'Buat Jurnal Baru'}
              </h2>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}>
                <X size={18} />
              </Button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Tanggal</Label>
                <Input
                  type="date"
                  value={form.tanggal}
                  onChange={e => setForm({ ...form, tanggal: e.target.value })}
                  max={today}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Kegiatan</Label>
                <textarea
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  rows={4}
                  placeholder="Deskripsikan kegiatan yang dilakukan hari ini..."
                  value={form.kegiatan}
                  onChange={e => setForm({ ...form, kegiatan: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Kendala <span className="text-muted-foreground text-xs">(opsional)</span></Label>
                <textarea
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                  rows={3}
                  placeholder="Kendala yang dihadapi hari ini (jika ada)..."
                  value={form.kendala}
                  onChange={e => setForm({ ...form, kendala: e.target.value })}
                />
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>
                  Batal
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'Menyimpan...' : editData ? 'Update Jurnal' : 'Simpan Jurnal'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Hapus */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-2">Hapus Jurnal</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Apakah Anda yakin ingin menghapus jurnal tanggal{' '}
              <strong>{formatDate(deleteTarget?.tanggal)}</strong>?
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowDeleteModal(false)}>
                Batal
              </Button>
              <Button variant="destructive" className="flex-1" onClick={handleDelete} disabled={loading}>
                {loading ? 'Menghapus...' : 'Ya, Hapus'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}