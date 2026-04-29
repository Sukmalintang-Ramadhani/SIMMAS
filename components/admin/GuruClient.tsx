'use client'
import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { getStatusColor, getStatusLabel } from '@/lib/utils'

interface Props {
  guruList: any[]
  stats: { total: number; aktif: number; totalSiswa: number; rataRata: number }
}

const emptyForm = {
  nip: '', nama: '', mata_pelajaran: '', telepon: '', email: '', status: 'aktif'
}

export function GuruClient({ guruList, stats }: Props) {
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

  const filtered = guruList.filter(g => {
    const matchSearch = !search ||
      g.nama.toLowerCase().includes(search.toLowerCase()) ||
      g.nip?.includes(search) ||
      g.email?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || g.status === filterStatus
    return matchSearch && matchStatus
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  function openAdd() {
    setForm(emptyForm)
    setEditData(null)
    setShowModal(true)
  }

  function openEdit(guru: any) {
    setForm({
      nip: guru.nip ?? '',
      nama: guru.nama ?? '',
      mata_pelajaran: guru.mata_pelajaran ?? '',
      telepon: guru.telepon ?? '',
      email: guru.email ?? '',
      status: guru.status ?? 'aktif',
    })
    setEditData(guru)
    setShowModal(true)
  }

  function openDelete(guru: any) {
    setDeleteTarget(guru)
    setShowDeleteModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    if (editData) {
      const { error } = await supabase.from('guru').update({
        nip: form.nip,
        nama: form.nama,
        mata_pelajaran: form.mata_pelajaran,
        telepon: form.telepon,
        email: form.email,
        status: form.status,
      }).eq('id', editData.id)

      if (error) { showToast.error('Gagal mengupdate data guru'); setLoading(false); return }
      showToast.success('Data guru berhasil diupdate!')
    } else {
      const { error } = await supabase.from('guru').insert({
        nip: form.nip,
        nama: form.nama,
        mata_pelajaran: form.mata_pelajaran,
        telepon: form.telepon,
        email: form.email,
        status: form.status,
      })

      if (error) { showToast.error('Gagal menambah guru'); setLoading(false); return }
      showToast.success('Guru berhasil ditambahkan!')
    }

    setShowModal(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setLoading(true)
    const { error } = await supabase.from('guru').delete().eq('id', deleteTarget.id)
    if (error) { showToast.error('Gagal menghapus guru'); setLoading(false); return }
    showToast.success('Guru berhasil dihapus!')
    setShowDeleteModal(false)
    setDeleteTarget(null)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Manajemen Guru</h1>
        <p className="text-muted-foreground mt-1">Kelola data guru pembimbing</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Guru', value: stats.total, color: 'text-foreground' },
          { label: 'Guru Aktif', value: stats.aktif, color: 'text-emerald-500' },
          { label: 'Total Siswa Bimbingan', value: stats.totalSiswa, color: 'text-primary' },
          { label: 'Rata-rata Siswa', value: stats.rataRata, color: 'text-orange-500' },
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
            <div className="flex flex-col sm:flex-row gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari guru..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  className="pl-9"
                />
              </div>
              <select
                className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={filterStatus}
                onChange={e => { setFilterStatus(e.target.value); setPage(1) }}
              >
                <option value="">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="tidak_aktif">Tidak Aktif</option>
              </select>
            </div>
            <Button onClick={openAdd} className="gap-2 shrink-0">
              <Plus size={16} /> Tambah Guru
            </Button>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {['NIP', 'Nama', 'Mata Pelajaran', 'Kontak', 'Siswa', 'Status', 'Aksi'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      Tidak ada data guru
                    </td>
                  </tr>
                ) : paginated.map((g: any) => (
                  <tr key={g.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs">{g.nip ?? '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">
                          {g.nama.charAt(0)}
                        </div>
                        <span className="font-medium whitespace-nowrap">{g.nama}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{g.mata_pelajaran ?? '-'}</td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        {g.email && <p className="text-xs text-muted-foreground">✉ {g.email}</p>}
                        {g.telepon && <p className="text-xs text-muted-foreground">☎ {g.telepon}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary">
                        {g.siswa?.length ?? 0} siswa
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(g.status)}`}>
                        {getStatusLabel(g.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => openEdit(g)}>
                          <Pencil size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => openDelete(g)}>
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

      {/* Modal Tambah/Edit */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-semibold">{editData ? 'Edit Guru' : 'Tambah Guru'}</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}><X size={18} /></Button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>NIP</Label>
                  <Input placeholder="19750101..." value={form.nip} onChange={e => setForm({ ...form, nip: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Nama Lengkap</Label>
                  <Input placeholder="Nama guru" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Mata Pelajaran</Label>
                <Input placeholder="Pemrograman Web & Mobile" value={form.mata_pelajaran} onChange={e => setForm({ ...form, mata_pelajaran: e.target.value })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input type="email" placeholder="guru@sekolah.sch.id" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Telepon</Label>
                  <Input placeholder="08xxxxxxxxxx" value={form.telepon} onChange={e => setForm({ ...form, telepon: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={form.status}
                  onChange={e => setForm({ ...form, status: e.target.value })}
                >
                  <option value="aktif">Aktif</option>
                  <option value="tidak_aktif">Tidak Aktif</option>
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
            <h3 className="text-lg font-semibold mb-2">Hapus Guru</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Apakah Anda yakin ingin menghapus <strong>{deleteTarget?.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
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