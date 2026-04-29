'use client'
import { useState } from 'react'
import { Search, Pencil, Trash2, X, Plus, Users } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { formatDate } from '@/lib/utils'

interface Props {
  userList: any[]
}

const roleColor: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  guru: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  siswa: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
}

const roleLabel: Record<string, string> = {
  admin: 'Admin',
  guru: 'Guru',
  siswa: 'Siswa',
}

const roleIcon: Record<string, string> = {
  admin: '⊙',
  guru: '⊕',
  siswa: '⊞',
}

export function PenggunaClient({ userList }: Props) {
  const [search, setSearch] = useState('')
  const [filterRole, setFilterRole] = useState('')
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editData, setEditData] = useState<any>(null)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [editForm, setEditForm] = useState({ nama: '', role: '' })
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const perPage = 5
  const supabase = createClient()
  const router = useRouter()

  const filtered = userList.filter(u => {
    const matchSearch = !search ||
      u.nama?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()) ||
      u.role?.toLowerCase().includes(search.toLowerCase())
    const matchRole = !filterRole || u.role === filterRole
    return matchSearch && matchRole
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const paginated = filtered.slice((page - 1) * perPage, page * perPage)

  const totalPerRole = {
    admin: userList.filter(u => u.role === 'admin').length,
    guru: userList.filter(u => u.role === 'guru').length,
    siswa: userList.filter(u => u.role === 'siswa').length,
  }

  function openEdit(user: any) {
    setEditForm({ nama: user.nama, role: user.role })
    setEditData(user)
    setShowEditModal(true)
  }

  function openDelete(user: any) {
    setDeleteTarget(user)
    setShowDeleteModal(true)
  }

  async function handleEdit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from('profiles')
      .update({ nama: editForm.nama, role: editForm.role })
      .eq('id', editData.id)

    if (error) { showToast.error('Gagal mengupdate pengguna'); setLoading(false); return }
    showToast.success('Data pengguna berhasil diupdate!')
    setShowEditModal(false)
    setLoading(false)
    router.refresh()
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setLoading(true)

    // Hapus dari profiles dulu (auth.users akan terhapus via cascade kalau ada)
    const { error } = await supabase
      .from('profiles')
      .delete()
      .eq('id', deleteTarget.id)

    if (error) { showToast.error('Gagal menghapus pengguna'); setLoading(false); return }
    showToast.success('Pengguna berhasil dihapus!')
    setShowDeleteModal(false)
    setDeleteTarget(null)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Manajemen User</h1>
        <p className="text-muted-foreground mt-1">Kelola akun pengguna sistem</p>
      </div>

      {/* Table Card */}
      <Card className="border border-border">
        <CardContent className="p-4 sm:p-6">
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6 justify-between items-start sm:items-center">
            <div className="flex items-center gap-2">
              <Users size={18} className="text-primary" />
              <h2 className="font-semibold">Daftar User</h2>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
              <div className="relative">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari nama, email, atau role..."
                  value={search}
                  onChange={e => { setSearch(e.target.value); setPage(1) }}
                  className="pl-9 w-full sm:w-64"
                />
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">⊘</span>
                <select
                  className="rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={filterRole}
                  onChange={e => { setFilterRole(e.target.value); setPage(1) }}
                >
                  <option value="">Semua Role</option>
                  <option value="admin">Admin</option>
                  <option value="guru">Guru</option>
                  <option value="siswa">Siswa</option>
                </select>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span>Tampilkan:</span>
                <span className="border border-border rounded px-2 py-1">{perPage}</span>
                <span>entri</span>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  {['User', 'Email & Verifikasi', 'Role', 'Terdaftar', 'Aksi'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase tracking-wide whitespace-nowrap">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginated.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                      Tidak ada data pengguna
                    </td>
                  </tr>
                ) : paginated.map((u: any) => (
                  <tr key={u.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-sm font-bold shrink-0">
                          {u.nama?.charAt(0)?.toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium">{u.nama}</p>
                          <p className="text-xs text-muted-foreground">ID: {userList.indexOf(u) + 1}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1 text-sm text-muted-foreground">
                          <span>✉</span>
                          <span>{u.email}</span>
                        </div>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                          ✓ Verified
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${roleColor[u.role]}`}>
                        <span>{roleIcon[u.role]}</span>
                        {roleLabel[u.role]}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-muted-foreground whitespace-nowrap">
                      {formatDate(u.created_at)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-primary"
                          onClick={() => openEdit(u)}
                        >
                          <Pencil size={14} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-destructive"
                          onClick={() => openDelete(u)}
                        >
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
              Menampilkan {paginated.length} dari {filtered.length} pengguna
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

      {/* Modal Edit */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-lg font-semibold">Edit Pengguna</h2>
              <Button variant="ghost" size="icon" onClick={() => setShowEditModal(false)}>
                <X size={18} />
              </Button>
            </div>
            <form onSubmit={handleEdit} className="p-6 space-y-4">
              <div className="space-y-2">
                <Label>Nama Lengkap</Label>
                <Input
                  value={editForm.nama}
                  onChange={e => setEditForm({ ...editForm, nama: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={editForm.role}
                  onChange={e => setEditForm({ ...editForm, role: e.target.value })}
                >
                  <option value="admin">Admin</option>
                  <option value="guru">Guru</option>
                  <option value="siswa">Siswa</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowEditModal(false)}>
                  Batal
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? 'Menyimpan...' : 'Update'}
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
            <h3 className="text-lg font-semibold mb-2">Hapus Pengguna</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Apakah Anda yakin ingin menghapus akun <strong>{deleteTarget?.nama}</strong>? Tindakan ini tidak dapat dibatalkan.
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