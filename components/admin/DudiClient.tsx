'use client'
import { useState } from 'react'
import { Plus, Search, Pencil, Trash2, X, Building2, MapPin, Phone, Mail } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { getStatusColor, getStatusLabel } from '@/lib/utils'

interface Props {
  dudiList: any[]
  stats: { total: number; aktif: number; tidakAktif: number; totalSiswaMagang: number }
}

const emptyForm = {
  nama_perusahaan: '', alamat: '', telepon: '', email: '',
  website: '', penanggung_jawab: '', status: 'aktif'
}

export function DudiClient({ dudiList, stats }: Props) {
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editData, setEditData] = useState<any>(null)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const perPage = 5
  const supabase = createClient()
  const router = useRouter()

  const filtered = dudiList.filter(d => {
    return !search ||
      d.nama_perusahaan.toLowerCase().includes(search.toLowerCase()) ||
      d.alamat?.toLowerCase().includes(search.toLowerCase()) ||
      d.penanggung_jawab?.toLowerCase().includes(search.toLowerCase())
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  function openAdd() {
    setForm(emptyForm)
    setEditData(null)
    setShowModal(true)
  }

  function openEdit(dudi: any) {
    setForm({
      nama_perusahaan: dudi.nama_perusahaan ?? '',
      alamat: dudi.alamat ?? '',
      telepon: dudi.telepon ?? '',
      email: dudi.email ?? '',
      website: dudi.website ?? '',
      penanggung_jawab: dudi.penanggung_jawab ?? '',
      status: dudi.status ?? 'aktif',
    })
    setEditData(dudi)
    setShowModal(true)
  }

  function openDelete(dudi: any) {
    setDeleteTarget(dudi)
    setShowDeleteModal(true)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    if (editData) {
      const { error } = await supabase.from('dudi').update({
        nama_perusahaan: form.nama_perusahaan,
        alamat: form.alamat,
        telepon: form.telepon,
        email: form.email,
        website: form.website,
        penanggung_jawab: form.penanggung_jawab,
        status: form.status,
      }).eq('id', editData.id)

      if (error) { showToast.error('Gagal mengupdate data DUDI'); setLoading(false); return }
      showToast.success('Data DUDI berhasil diupdate!')
    } else {
      const { error } = await supabase.from('dudi').insert({
        nama_perusahaan: form.nama_perusahaan,
        alamat: form.alamat,
        telepon: form.telepon,
        email: form.email,
        website: form.website,
        penanggung_jawab: form.penanggung_jawab,
        status: form.status,
      })

      if (error) { showToast.error('Gagal menambah DUDI'); setLoading(false); return }
      showToast.success('DUDI berhasil ditambahkan!')
    }

    setShowModal(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setLoading(true)
    const { error } = await supabase.from('dudi').delete().eq('id', deleteTarget.id)
    if (error) { showToast.error('Gagal menghapus DUDI'); setLoading(false); return }
    showToast.success('DUDI berhasil dihapus!')
    setShowDeleteModal(false)
    setDeleteTarget(null)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Manajemen DUDI</h1>
        <p className="text-muted-foreground mt-1">Kelola data perusahaan mitra magang</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total DUDI', sub: 'Perusahaan mitra', value: stats.total, color: 'text-foreground', icon: '🏢' },
          { label: 'DUDI Aktif', sub: 'Perusahaan aktif', value: stats.aktif, color: 'text-emerald-500', icon: '✅' },
          { label: 'DUDI Tidak Aktif', sub: 'Perusahaan tidak aktif', value: stats.tidakAktif, color: 'text-destructive', icon: '❌' },
          { label: 'Total Siswa Magang', sub: 'Siswa magang aktif', value: stats.totalSiswaMagang, color: 'text-primary', icon: '👤' },
        ].map((s, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-start justify-between mb-2">
                <span className="text-xl">{s.icon}</span>
              </div>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm font-medium text-foreground mt-1">{s.label}</p>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Table Card */}
      <Card className="border border-border">
        <CardContent className="p-4 sm:p-6">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6 justify-between items-start sm:items-center">
            <div className="flex items-center gap-2">
              <Building2 size={18} className="text-primary" />
              <h2 className="font-semibold text-foreground">Daftar DUDI</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari perusahaan, alamat, penanggung jawab..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  className="pl-9 w-full sm:w-72"
                />
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Tampilkan:</span>
                <span className="border border-border rounded px-2 py-1">{perPage}</span>
                <span>entri</span>
              </div>
              <Button onClick={openAdd} className="gap-2 shrink-0">
                <Plus size={16} /> Tambah DUDI
              </Button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {['Perusahaan', 'Kontak', 'Penanggung Jawab', 'Status', 'Siswa Magang', 'Aksi'].map(h => (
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
                      Tidak ada data DUDI
                    </td>
                  </tr>
                ) : paginated.map((d: any) => (
                  <tr key={d.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                          <Building2 size={16} className="text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{d.nama_perusahaan}</p>
                          {d.alamat && (
                            <div className="flex items-center gap-1 text-xs text-muted-foreground mt-0.5">
                              <MapPin size={10} />
                              <span className="truncate max-w-50">{d.alamat}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-0.5">
                        {d.email && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Mail size={10} /> <span>{d.email}</span>
                          </div>
                        )}
                        {d.telepon && (
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Phone size={10} /> <span>{d.telepon}</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {d.penanggung_jawab ? (
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-bold">
                            {d.penanggung_jawab.charAt(0)}
                          </div>
                          <span className="text-sm">{d.penanggung_jawab}</span>
                        </div>
                      ) : <span className="text-muted-foreground">-</span>}
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(d.status)}`}>
                        {getStatusLabel(d.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-primary text-primary-foreground text-xs font-bold">
                        {d.siswa_count}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary" onClick={() => openEdit(d)}>
                          <Pencil size={14} />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={() => openDelete(d)}>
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
              <h2 className="text-lg font-semibold">{editData ? 'Edit DUDI' : 'Tambah DUDI'}</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowModal(false)}><X size={18} /></Button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Nama Perusahaan</Label>
                <Input
                  placeholder="PT. Teknologi Nusantara"
                  value={form.nama_perusahaan}
                  onChange={e => setForm({ ...form, nama_perusahaan: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Alamat</Label>
                <Input
                  placeholder="Jl. HR Muhammad No. 123, Surabaya"
                  value={form.alamat}
                  onChange={e => setForm({ ...form, alamat: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Telepon</Label>
                  <Input
                    placeholder="031-5551234"
                    value={form.telepon}
                    onChange={e => setForm({ ...form, telepon: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Email</Label>
                  <Input
                    type="email"
                    placeholder="info@perusahaan.co.id"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Website</Label>
                  <Input
                    placeholder="www.perusahaan.co.id"
                    value={form.website}
                    onChange={e => setForm({ ...form, website: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Penanggung Jawab</Label>
                  <Input
                    placeholder="Nama PIC"
                    value={form.penanggung_jawab}
                    onChange={e => setForm({ ...form, penanggung_jawab: e.target.value })}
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
            <h3 className="text-lg font-semibold mb-2">Hapus DUDI</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Apakah Anda yakin ingin menghapus <strong>{deleteTarget?.nama_perusahaan}</strong>? Semua data magang terkait juga akan terhapus.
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