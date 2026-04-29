'use client'
import Link from 'next/link'
import {
  FileText, CheckCircle, Clock, XCircle,
  Plus, BookOpen, GraduationCap, ArrowRight
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils'
import { format } from 'date-fns'
import { id } from 'date-fns/locale'

interface Props {
  profile: any
  siswaData: any
  magangData: any
  jurnalTerbaru: any[]
  stats: { total: number; disetujui: number; pending: number; ditolak: number }
}

export function SiswaDashboardClient({ profile, siswaData, magangData, jurnalTerbaru, stats }: Props) {
  const today = format(new Date(), 'dd MMMM yyyy', { locale: id })

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-linear-to-r from-blue-600 to-indigo-700 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 left-1/3 w-24 h-24 bg-white/5 rounded-full translate-y-1/2" />
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold">
              Selamat Datang, {profile?.nama}! 👋
            </h1>
            <p className="text-blue-100 mt-1 text-sm">
              {siswaData?.nis} • {siswaData?.kelas} • {siswaData?.jurusan}
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-blue-100 text-sm bg-white/10 rounded-lg px-3 py-1.5">
            <span>📅</span>
            <span>{today}</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total Jurnal', sub: 'Jurnal yang dibuat', value: stats.total, color: 'text-foreground', icon: <FileText size={18} className="text-primary" /> },
          { label: 'Disetujui', sub: 'Jurnal disetujui', value: stats.disetujui, color: 'text-emerald-500', icon: <CheckCircle size={18} className="text-emerald-500" /> },
          { label: 'Pending', sub: 'Menunggu verifikasi', value: stats.pending, color: 'text-orange-500', icon: <Clock size={18} className="text-orange-500" /> },
          { label: 'Ditolak', sub: 'Jurnal ditolak', value: stats.ditolak, color: 'text-destructive', icon: <XCircle size={18} className="text-destructive" /> },
        ].map((s, i) => (
          <Card key={i} className="border border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="p-1.5 rounded-lg bg-muted">{s.icon}</div>
              </div>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-sm font-medium text-foreground mt-1">{s.label}</p>
              <p className="text-xs text-muted-foreground">{s.sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Informasi Magang */}
        <div className="xl:col-span-2 space-y-4">
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <GraduationCap size={18} className="text-primary" />
                <CardTitle className="text-base">Informasi Magang</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              {!magangData ? (
                <div className="py-10 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                    <GraduationCap size={28} className="text-muted-foreground/40" />
                  </div>
                  <p className="font-medium text-muted-foreground">Belum ada data magang</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Silakan hubungi guru pembimbing Anda
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                      { label: 'Perusahaan', value: magangData.nama_perusahaan },
                      { label: 'Alamat', value: magangData.alamat_dudi ?? '-' },
                      { label: 'Periode', value: `${formatDate(magangData.tanggal_mulai)} - ${formatDate(magangData.tanggal_selesai)}` },
                      { label: 'Pembimbing', value: magangData.nama_guru ?? '-' },
                    ].map((item, i) => (
                      <div key={i} className="bg-muted/30 rounded-lg p-3">
                        <p className="text-xs text-muted-foreground mb-1">{item.label}</p>
                        <p className="text-sm font-medium">{item.value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-sm text-muted-foreground">Status Magang</span>
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(magangData.status)}`}>
                      {getStatusLabel(magangData.status)}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Aktivitas Jurnal Terbaru */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <BookOpen size={18} className="text-primary" />
                  <CardTitle className="text-base">Aktivitas Jurnal Terbaru</CardTitle>
                </div>
                <Link href="/siswa/jurnal">
                  <Button variant="ghost" size="sm" className="text-primary text-xs gap-1">
                    Lihat Semua <ArrowRight size={14} />
                  </Button>
                </Link>
              </div>
            </CardHeader>
            <CardContent>
              {jurnalTerbaru.length === 0 ? (
                <div className="py-10 text-center">
                  <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-3">
                    <BookOpen size={28} className="text-muted-foreground/40" />
                  </div>
                  <p className="font-medium text-muted-foreground">Belum ada jurnal</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Mulai dokumentasikan kegiatan magang Anda
                  </p>
                  <Link href="/siswa/jurnal" className="mt-4 inline-block">
                    <Button size="sm" className="gap-2 mt-3">
                      <Plus size={14} /> Buat Jurnal Pertama
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {jurnalTerbaru.map((j: any) => (
                    <div key={j.id} className="flex items-start gap-3 p-3 rounded-lg border border-border hover:bg-muted/30 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-medium line-clamp-1">{j.kegiatan}</p>
                          <span className={`shrink-0 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(j.status)}`}>
                            {getStatusLabel(j.status)}
                          </span>
                        </div>
                        {j.kendala && (
                          <p className="text-xs text-orange-500 mt-0.5">Kendala: {j.kendala}</p>
                        )}
                        {j.catatan_guru && (
                          <p className="text-xs text-muted-foreground mt-0.5 italic">
                            Catatan guru: {j.catatan_guru}
                          </p>
                        )}
                        <p className="text-xs text-muted-foreground mt-1">
                          📅 {formatDate(j.tanggal)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Aksi Cepat */}
        <div className="space-y-4">
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">⚡ Aksi Cepat</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/siswa/jurnal" className="block">
                <Button className="w-full gap-2 justify-start">
                  <Plus size={16} /> Buat Jurnal Baru
                </Button>
              </Link>
              <Link href="/siswa/jurnal" className="block">
                <Button variant="outline" className="w-full gap-2 justify-start">
                  <BookOpen size={16} /> Lihat Semua Jurnal
                </Button>
              </Link>
              <Link href="/siswa/magang" className="block">
                <Button variant="outline" className="w-full gap-2 justify-start">
                  <GraduationCap size={16} /> Info Magang
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Info Pembimbing */}
          {siswaData?.guru && (
            <Card className="border border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">👨‍🏫 Guru Pembimbing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                    {siswaData.guru.nama?.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-sm">{siswaData.guru.nama}</p>
                    <p className="text-xs text-muted-foreground">Pembimbing Magang</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}