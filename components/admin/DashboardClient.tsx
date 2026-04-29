'use client'
import { Users, Building2, GraduationCap, BookOpen, ArrowRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils'
import Link from 'next/link'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface Props {
  stats: {
    totalSiswa: number
    totalDudi: number
    totalMagang: number
    totalGuru: number
  }
  magangTerbaru: any[]
  logbookTerbaru: any[]
  dudiAktif: any[]
}

export function DashboardClient({ stats, magangTerbaru, logbookTerbaru, dudiAktif }: Props) {
  const today = format(new Date(), 'EEEE, dd MMMM yyyy', { locale: id })

  const statCards = [
    { label: 'Total Siswa', value: stats.totalSiswa, sub: 'Seluruh siswa terdaftar', icon: <Users size={22} className="text-primary" />, color: 'text-primary' },
    { label: 'Perusahaan Mitra', value: stats.totalDudi, sub: 'DUDI aktif yang bermitra', icon: <Building2 size={22} className="text-emerald-500" />, color: 'text-emerald-500' },
    { label: 'Siswa Magang', value: stats.totalMagang, sub: 'Sedang aktif magang', icon: <GraduationCap size={22} className="text-orange-500" />, color: 'text-orange-500' },
    { label: 'Logbook Hari Ini', value: 0, sub: 'Laporan masuk hari ini', icon: <BookOpen size={22} className="text-purple-500" />, color: 'text-purple-500' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Ringkasan aktivitas sistem magang</p>
        </div>
        <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground bg-background border border-border rounded-lg px-3 py-2">
          <span>📅</span>
          <span>{today}</span>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {statCards.map((s, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-4 sm:p-6">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2 rounded-lg bg-muted">{s.icon}</div>
              </div>
              <p className={`text-2xl sm:text-3xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm font-medium text-foreground mt-1">{s.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Bottom Section */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Magang Terbaru */}
        <div className="xl:col-span-2 space-y-4">
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <GraduationCap size={18} className="text-primary" />
                  <div>
                    <CardTitle className="text-base">Magang Terbaru</CardTitle>
                    <p className="text-xs text-muted-foreground">Penempatan magang terakhir</p>
                  </div>
                </div>
                <Link href="/admin/magang">
                  <Button variant="ghost" size="sm" className="text-primary text-xs gap-1">
                    Lihat Semua <ArrowRight size={14} />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              {magangTerbaru.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground text-sm">Belum ada data magang</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-t border-border bg-muted/50">
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Siswa</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Perusahaan</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide hidden md:table-cell">Periode</th>
                        <th className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground uppercase tracking-wide">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {magangTerbaru.map((m: any) => (
                        <tr key={m.id} className="hover:bg-muted/30 transition-colors">
                          <td className="px-4 py-3 font-medium">{m.nama_siswa}</td>
                          <td className="px-4 py-3 text-muted-foreground">{m.nama_perusahaan}</td>
                          <td className="px-4 py-3 text-muted-foreground hidden md:table-cell">
                            {m.tanggal_mulai ? `${formatDate(m.tanggal_mulai)} - ${formatDate(m.tanggal_selesai)}` : '-'}
                          </td>
                          <td className="px-4 py-3">
                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(m.status)}`}>
                              {getStatusLabel(m.status)}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Logbook Terbaru */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen size={18} className="text-primary" />
                  <div>
                    <CardTitle className="text-base">Logbook Terbaru</CardTitle>
                    <p className="text-xs text-muted-foreground">Catatan aktivitas siswa</p>
                  </div>
                </div>
                <Link href="/admin/magang">
                  <Button variant="ghost" size="sm" className="text-primary text-xs gap-1">
                    Lihat Semua <ArrowRight size={14} />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent className="space-y-3 pb-4">
              {logbookTerbaru.length === 0 ? (
                <div className="py-4 text-center text-muted-foreground text-sm">Belum ada logbook</div>
              ) : (
                logbookTerbaru.map((j: any) => (
                  <div key={j.id} className="flex items-start gap-3">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-medium truncate">{j.kegiatan}</p>
                        <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(j.status)}`}>
                          {getStatusLabel(j.status)}
                        </span>
                      </div>
                      {j.kendala && (
                        <p className="text-xs text-orange-500 mt-0.5">Kendala: {j.kendala}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-0.5">
                        📅 {formatDate(j.tanggal)} • {j.nama_siswa}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>

        {/* DUDI Aktif */}
        <Card className="border border-border">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 size={18} className="text-primary" />
                <div>
                  <CardTitle className="text-base">DUDI Aktif</CardTitle>
                  <p className="text-xs text-muted-foreground">Mitra perusahaan</p>
                </div>
              </div>
              <Link href="/admin/dudi">
                <Button variant="ghost" size="sm" className="text-primary text-xs gap-1">
                  Semua <ArrowRight size={14} />
                </Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3 pb-4">
            {dudiAktif.map((d: any) => (
              <div key={d.id} className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-medium truncate">{d.nama_perusahaan}</p>
                  <p className="text-xs text-muted-foreground truncate">{d.alamat}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0 text-xs text-muted-foreground">
                  <Users size={12} />
                  <span>{d.siswa_count}</span>
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-border flex justify-between text-sm">
              <span className="text-muted-foreground">Total DUDI Partner</span>
              <span className="font-semibold">{dudiAktif.length}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}