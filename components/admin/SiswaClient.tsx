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
import { getStatusColor, getStatusLabel, logActivity } from '@/lib/utils'

interface Props {
  siswaList: any[]
  guruList: any[]
  stats: { total: number; magang: number; selesai: number }
}

const emptyForm = {
  nis: '', nama: '', kelas: '', jurusan: '', telepon: '', email: '', guru_id: '', status: 'aktif'
}

export function SiswaClient({ siswaList, guruList, stats }: Props) {
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterKelas, setFilterKelas] = useState('')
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

  const filtered = siswaList.filter(s => {
    const matchSearch = !search ||
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nis.includes(search) ||
      s.email?.toLowerCase().includes(search.toLowerCase())
    const matchStatus = !filterStatus || s.status === filterStatus
    const matchKelas = !filterKelas || s.kelas === filterKelas
    return matchSearch && matchStatus && matchKelas
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)
  const kelasOptions = [...new Set(siswaList.map(s => s.kelas).filter(Boolean))]

  function openAdd() {
    setForm(emptyForm)
    setEditData(null)
    setShowModal(true)
  }

  function openEdit(siswa: any) {
    setForm({
      nis: siswa.nis ?? '',
      nama: siswa.nama ?? '',
      kelas: siswa.kelas ?? '',
      jurusan: siswa.jurusan ?? '',
      telepon: siswa.telepon ?? '',
      email: siswa.email ?? '',
      guru_id: siswa.guru_id ?? '',
      status: siswa.status ?? 'aktif',
    })
    setEditData(siswa)
    setShowModal(true)
  }

  function openDelete(siswa: any) {
    setDeleteTarget(siswa)
    setShowDeleteModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    if (editData) {
      const { error } = await supabase.from('siswa').update({
        nis: form.nis,
        nama: form.nama,
        kelas: form.kelas,
        jurusan: form.jurusan,
        telepon: form.telepon,
        email: form.email,
        guru_id: form.guru_id || null,
        status: form.status,
      }).eq('id', editData.id)

      if (error) { showToast.error('Gagal mengupdate data siswa'); setLoading(false); return }
      await logActivity(supabase, 'update', 'siswa', editData.id, `Update data siswa: ${form.nama}`)
      showToast.success('Data siswa berhasil diupdate!')
    } else {
      const { data, error } = await supabase.from('siswa').insert({
        nis: form.nis,
        nama: form.nama,
        kelas: form.kelas,
        jurusan: form.jurusan,
        telepon: form.telepon,
        email: form.email,
        guru_id: form.guru_id || null,
        status: form.status,
      }).select().single()

      if (error) { showToast.error('Gagal menambah siswa'); setLoading(false); return }
      await logActivity(supabase, 'create', 'siswa', data?.id, `Tambah siswa baru: ${form.nama}`)
      showToast.success('Siswa berhasil ditambahkan!')
    }

    setShowModal(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setLoading(true)
    const { error } = await supabase.from('siswa').delete().eq('id', deleteTarget.id)
    if (error) { showToast.error('Gagal menghapus siswa'); setLoading(false); return }
    await logActivity(supabase, 'delete', 'siswa', deleteTarget.id, `Hapus siswa: ${deleteTarget.nama}`)
    showToast.success('Siswa berhasil dihapus!')
    setShowDeleteModal(false)
    setDeleteTarget(null)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Manajemen Siswa</h1>
        <p className="text-muted-foreground mt-1">Kelola data siswa dan penugasan magang</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Siswa', value: stats.total, color: 'text-foreground' },
          { label: 'Sedang Magang', value: stats.magang, color: 'text-primary' },
          { label: 'Selesai Magang', value: stats.selesai, color: 'text-emerald-500' },
          { label: 'Belum Ada Pembimbing', value: siswaList.filter(s => !s.guru_id).length, color: 'text-orange-500' },
        ].map((s, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border border-border">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-3 mb-4 justify-between">
            <div className="flex flex-col sm:flex-row gap-2 flex-1">
              <div className="relative flex-1 max-w-sm">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input placeholder="Cari siswa..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} className="pl-9" />
              </div>
              <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterStatus} onChange={e => { setFilterStatus(e.target.value); setPage(1) }}>
                <option value="">Semua Status</option>
                <option value="aktif">Aktif</option>
                <option value="magang">Magang</option>
                <option value="selesai">Selesai</option>
              </select>
              <select className="rounded-md border border-input bg-background px-3 py-2 text-sm" value={filterKelas} onChange={e => { setFilterKelas(e.target.value); setPage(1) }}>
                <option value="">Semua Kelas</option>
                {kelasOptions.map(k => <option key={k} value={k}>{k}</option>)}
              </select>
            </div>
            <Button onClick={openAdd} className="gap-2 shrink-0">
              <Plus size={16} /> Tambah Siswa
            </Button>
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {['NIS', 'Nama', 'Kelas/Jurusan', 'Kontak', 'Status', 'Pembimbing', 'Aksi'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Tidak ada data siswa</td></tr>
                ) : paginated.map((s: any) => (
                  <tr key={s.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3 font-mono text-sm">{s.nis}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold shrink-0">{s.nama.charAt(0)}</div>
                        <span className="font-medium whitespace-nowrap">{s.nama}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{s.kelas} {s.jurusan ? `- ${s.jurusan}` : ''}</td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        {s.email && <p className="text-xs text-muted-foreground">✉ {s.email}</p>}
                        {s.telepon && <p className="text-xs text-muted-foreground">☎ {s.telepon}</p>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(s.status)}`}>{getStatusLabel(s.status)}</span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">
                      {s.guru ? <div><p className="text-xs">{s.guru.nama}</p></div> : <span className="text-xs">-</span>}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => openEdit(s)}><Pencil size={14} /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => openDelete(s)}><Trash2 size={14} /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between mt-4 flex-wrap gap-2">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>Tampilkan</span><span className="border border-border rounded px-2 py-1">{perPage}</span><span>data</span>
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

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-semibold">{editData ? 'Edit Siswa' : 'Tambah Siswa'}</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}><X size={18} /></Button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>NIS</Label><Input placeholder="2021001" value={form.nis} onChange={e => setForm({ ...form, nis: e.target.value })} required /></div>
                <div className="space-y-2"><Label>Nama Lengkap</Label><Input placeholder="Nama siswa" value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} required /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Kelas</Label><Input placeholder="XII" value={form.kelas} onChange={e => setForm({ ...form, kelas: e.target.value })} /></div>
                <div className="space-y-2"><Label>Jurusan</Label><Input placeholder="RPL" value={form.jurusan} onChange={e => setForm({ ...form, jurusan: e.target.value })} /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2"><Label>Email</Label><Input type="email" placeholder="siswa@email.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></div>
                <div className="space-y-2"><Label>Telepon</Label><Input placeholder="08xxxxxxxxxx" value={form.telepon} onChange={e => setForm({ ...form, telepon: e.target.value })} /></div>
              </div>
              <div className="space-y-2">
                <Label>Guru Pembimbing</Label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.guru_id} onChange={e => setForm({ ...form, guru_id: e.target.value })}>
                  <option value="">-- Pilih Guru --</option>
                  {guruList.map((g: any) => <option key={g.id} value={g.id}>{g.nama}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <select className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="aktif">Aktif</option>
                  <option value="magang">Magang</option>
                  <option value="selesai">Selesai</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>Batal</Button>
                <Button type="submit" className="flex-1" disabled={loading}>{loading ? 'Menyimpan...' : editData ? 'Update' : 'Tambah'}</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-2">Hapus Siswa</h3>
            <p className="text-muted-foreground text-sm mb-6">Apakah Anda yakin ingin menghapus <strong>{deleteTarget?.nama}</strong>?</p>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => setShowDeleteModal(false)}>Batal</Button>
              <Button variant="destructive" className="flex-1" onClick={handleDelete} disabled={loading}>{loading ? 'Menghapus...' : 'Ya, Hapus'}</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}