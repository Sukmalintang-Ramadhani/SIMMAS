'use client'
import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, GraduationCap } from 'lucide-react'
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
  siswaList: any[]
  dudiList: any[]
  guruList: any[]
  stats: { total: number; aktif: number; selesai: number; dibatalkan: number }
}

const emptyForm = {
  siswa_id: '', dudi_id: '', guru_id: '',
  tanggal_mulai: '', tanggal_selesai: '', status: 'aktif'
}

export function MagangClient({ magangList, siswaList, dudiList, guruList, stats }: Props) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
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

  const filtered = magangList.filter(m => {
    const matchSearch = !search ||
      m.nama_siswa?.toLowerCase().includes(search.toLowerCase()) ||
      m.nama_perusahaan?.toLowerCase().includes(search.toLowerCase()) ||
      m.nama_guru?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || m.status === filterStatus
    return matchSearch && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  function openAdd() {
    setForm(emptyForm)
    setEditData(null)
    setShowModal(true)
  }

  function openEdit(magang: any) {
    setForm({
      siswa_id: magang.siswa_id ?? '',
      dudi_id: magang.dudi_id ?? '',
      guru_id: magang.guru_id ?? '',
      tanggal_mulai: magang.tanggal_mulai ?? '',
      tanggal_selesai: magang.tanggal_selesai ?? '',
      status: magang.status ?? 'aktif',
    })
    setEditData(magang)
    setShowModal(true)
  }

  function openDelete(magang: any) {
    setDeleteTarget(magang)
    setShowDeleteModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const payload = {
      siswa_id: form.siswa_id,
      dudi_id: form.dudi_id,
      guru_id: form.guru_id || null,
      tanggal_mulai: form.tanggal_mulai || null,
      tanggal_selesai: form.tanggal_selesai || null,
      status: form.status,
    }

    if (editData) {
      const { error } = await supabase
        .from('magang')
        .update(payload)
        .eq('id', editData.id)

      if (error) { showToast.error('Gagal mengupdate data magang'); setLoading(false); return }
      showToast.success('Data magang berhasil diupdate!')
    } else {
      const { error } = await supabase.from('magang').insert(payload)
      if (error) { showToast.error('Gagal menambah magang'); setLoading(false); return }
      showToast.success('Data magang berhasil ditambahkan!')
    }

    setShowModal(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setLoading(true)
    const { error } = await supabase.from('magang').delete().eq('id', deleteTarget.id)
    if (error) { showToast.error('Gagal menghapus data magang'); setLoading(false); return }
    showToast.success('Data magang berhasil dihapus!')
    setShowDeleteModal(false)
    setDeleteTarget(null)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Manajemen Magang</h1>
        <p className="text-muted-foreground mt-1">Kelola penempatan dan monitoring magang siswa</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Magang', value: stats.total, color: 'text-foreground' },
          { label: 'Sedang Aktif', value: stats.aktif, color: 'text-primary' },
          { label: 'Selesai', value: stats.selesai, color: 'text-emerald-500' },
          { label: 'Dibatalkan', value: stats.dibatalkan, color: 'text-destructive' },
        ].map((s, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table Card */}
      <Card className="border border-border">
        <CardContent className="p-4 sm:p-6">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4 justify-between">
            <div className="flex items-center gap-2">
              <GraduationCap size={18} className="text-primary" />
              <h2 className="font-semibold">Data Magang</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari siswa, DUDI, atau guru..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  className="pl-9 w-full sm:w-72"
                />
              </div>
              <select
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={filterStatus}
                onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
              >
                <option value="">Semua Status</option>
                <option value="pending">Pending</option>
                <option value="aktif">Aktif</option>
                <option value="selesai">Selesai</option>
                <option value="dibatalkan">Dibatalkan</option>
              </select>
              <Button onClick={openAdd} className="gap-2 shrink-0">
                <Plus size={16} /> Tambah Magang
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {['Siswa', 'DUDI', 'Pembimbing', 'Periode', 'Status', 'Aksi'].map(h => (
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
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{m.nama_perusahaan}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{m.nama_guru ?? '-'}</td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                      {m.tanggal_mulai ? (
                        <div className="flex items-center gap-1 text-xs">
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
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => openEdit(m)}>
                          <Pencil size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => openDelete(m)}>
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
            <p className="text-sm text-muted-foreground">
              Menampilkan {paginated.length} dari {filtered.length} data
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

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-semibold">{editData ? 'Edit Magang' : 'Tambah Magang'}</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}><X size={18} /></Button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Siswa</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.siswa_id}
                  onChange={e => setForm({ ...form, siswa_id: e.target.value })}
                  required
                >
                  <option value="">-- Pilih Siswa --</option>
                  {siswaList.map((s: any) => (
                    <option key={s.id} value={s.id}>{s.nama} ({s.nis})</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>DUDI / Perusahaan</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.dudi_id}
                  onChange={e => setForm({ ...form, dudi_id: e.target.value })}
                  required
                >
                  <option value="">-- Pilih DUDI --</option>
                  {dudiList.map((d: any) => (
                    <option key={d.id} value={d.id}>{d.nama_perusahaan}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Guru Pembimbing</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.guru_id}
                  onChange={e => setForm({ ...form, guru_id: e.target.value })}
                >
                  <option value="">-- Pilih Guru --</option>
                  {guruList.map((g: any) => (
                    <option key={g.id} value={g.id}>{g.nama}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tanggal Mulai</Label>
                  <Input
                    type="date"
                    value={form.tanggal_mulai}
                    onChange={e => setForm({ ...form, tanggal_mulai: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tanggal Selesai</Label>
                  <Input
                    type="date"
                    value={form.tanggal_selesai}
                    onChange={e => setForm({ ...form, tanggal_selesai: e.target.value })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                >
                  <option value="pending">Pending</option>
                  <option value="aktif">Aktif</option>
                  <option value="selesai">Selesai</option>
                  <option value="dibatalkan">Dibatalkan</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>Batal</Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'Menyimpan...' : editData ? 'Update' : 'Tambah'}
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
            <h3 className="text-lg font-semibold mb-2">Hapus Data Magang</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Apakah Anda yakin ingin menghapus data magang <strong>{deleteTarget?.nama_siswa}</strong> di <strong>{deleteTarget?.nama_perusahaan}</strong>? Semua jurnal terkait juga akan terhapus.
            </p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowDeleteModal(false)}>Batal</Button>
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