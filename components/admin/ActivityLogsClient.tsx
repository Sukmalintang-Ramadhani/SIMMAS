'use client'
import { useState } from 'react'
import { Search, Trash2, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { formatRelative } from '@/lib/utils'

interface Props {
  logs: any[]
  stats: { total: number; created: number; updated: number; deleted: number }
}

const actionColor: Record<string, string> = {
  create: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
  update: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  delete: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  login: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  logout: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400',
  approve: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
  reject: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
}

const actionIcon: Record<string, string> = {
  create: '➕',
  update: '✏️',
  delete: '🗑️',
  login: '🔑',
  logout: '🚪',
  approve: '✅',
  reject: '❌',
}

const entityLabel: Record<string, string> = {
  siswa: 'Siswa',
  guru: 'Guru',
  dudi: 'DUDI',
  magang: 'Magang',
  jurnal: 'Jurnal',
  pengguna: 'Pengguna',
  pengaturan: 'Pengaturan',
}

export function ActivityLogsClient({ logs, stats }: Props) {
  const [search, setSearch] = useState('')
  const [filterAction, setFilterAction] = useState('')
  const [filterEntity, setFilterEntity] = useState('')
  const [showClearModal, setShowClearModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()
  const router = useRouter()

  const filtered = logs.filter(l => {
    const matchSearch = !search ||
      l.description?.toLowerCase().includes(search.toLowerCase()) ||
      l.profiles?.nama?.toLowerCase().includes(search.toLowerCase()) ||
      l.entity_type?.toLowerCase().includes(search.toLowerCase())
    const matchAction = !filterAction || l.action === filterAction
    const matchEntity = !filterEntity || l.entity_type === filterEntity
    return matchSearch && matchAction && matchEntity
  })

  async function handleClearLogs() {
    setLoading(true)
    const { error } = await supabase.from('activity_logs').delete().neq('id', '00000000-0000-0000-0000-000000000000')
    if (error) { showToast.error('Gagal menghapus logs'); setLoading(false); return }
    showToast.success('Semua activity logs berhasil dihapus!')
    setShowClearModal(false)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Activity Logs</h1>
          <p className="text-muted-foreground mt-1">Riwayat aktivitas admin di sistem</p>
        </div>
        <Button
          variant="destructive"
          className="gap-2"
          onClick={() => setShowClearModal(true)}
        >
          <Trash2 size={16} /> Clear Logs
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Logs', value: stats.total, color: 'text-foreground' },
          { label: 'Created', value: stats.created, color: 'text-emerald-500' },
          { label: 'Updated', value: stats.updated, color: 'text-primary' },
          { label: 'Deleted', value: stats.deleted, color: 'text-destructive' },
        ].map((s, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-4">
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card className="border border-border">
        <CardContent className="p-4">
          <div className="flex items-center gap-2 mb-3">
            <Search size={16} className="text-muted-foreground" />
            <h3 className="font-medium text-sm">Filters</h3>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search logs..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={filterAction}
              onChange={e => setFilterAction(e.target.value)}
            >
              <option value="">All Actions</option>
              <option value="create">Create</option>
              <option value="update">Update</option>
              <option value="delete">Delete</option>
              <option value="login">Login</option>
              <option value="logout">Logout</option>
              <option value="approve">Approve</option>
              <option value="reject">Reject</option>
            </select>
            <select
              className="rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={filterEntity}
              onChange={e => setFilterEntity(e.target.value)}
            >
              <option value="">All Entities</option>
              {Object.entries(entityLabel).map(([key, val]) => (
                <option key={key} value={key}>{val}</option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Timeline */}
      <Card className="border border-border">
        <CardContent className="p-4 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Clock size={18} className="text-primary" />
            <h3 className="font-semibold">Activity Timeline</h3>
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-primary text-primary-foreground">
              {filtered.length} logs
            </span>
          </div>

          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <Clock size={40} className="mx-auto mb-3 text-muted-foreground/30" />
              <p className="text-muted-foreground font-medium">Tidak ada activity logs</p>
              <p className="text-sm text-muted-foreground mt-1">
                Aktivitas akan muncul di sini setelah ada perubahan data
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((log: any, idx: number) => (
                <div key={log.id} className="flex gap-4">
                  {/* Timeline line */}
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0 ${actionColor[log.action] ?? 'bg-muted text-muted-foreground'}`}>
                      {actionIcon[log.action] ?? '•'}
                    </div>
                    {idx < filtered.length - 1 && (
                      <div className="w-0.5 flex-1 bg-border mt-1" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 pb-4">
                    <div className="bg-muted/30 rounded-lg p-3 border border-border">
                      <div className="flex items-start justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${actionColor[log.action]}`}>
                            {log.action?.toUpperCase()}
                          </span>
                          {log.entity_type && (
                            <span className="text-xs text-muted-foreground bg-muted px-2 py-0.5 rounded">
                              {entityLabel[log.entity_type] ?? log.entity_type}
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatRelative(log.created_at)}
                        </span>
                      </div>

                      {log.description && (
                        <p className="text-sm mt-2 text-foreground">{log.description}</p>
                      )}

                      {log.profiles && (
                        <div className="flex items-center gap-1.5 mt-2">
                          <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                            {log.profiles.nama?.charAt(0)}
                          </div>
                          <span className="text-xs text-muted-foreground">
                            {log.profiles.nama}
                            <span className="ml-1 opacity-60">({log.profiles.role})</span>
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal Clear Logs */}
      {showClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-background rounded-xl shadow-xl w-full max-w-sm p-6">
            <h3 className="text-lg font-semibold mb-2">Hapus Semua Logs</h3>
            <p className="text-muted-foreground text-sm mb-6">
              Apakah Anda yakin ingin menghapus semua activity logs? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowClearModal(false)}
              >
                Batal
              </Button>
              <Button
                variant="destructive"
                className="flex-1"
                onClick={handleClearLogs}
                disabled={loading}
              >
                {loading ? 'Menghapus...' : 'Ya, Hapus Semua'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}