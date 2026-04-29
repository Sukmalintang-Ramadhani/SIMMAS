'use client'
import { useState, useRef } from 'react'
import {
  Settings, Upload, Eye, Monitor, FileText,
  Printer, Building2, Phone, Mail, Globe,
  User, Hash, Save, Pencil, X
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'
import { showToast } from '@/lib/toast'
import { useRouter } from 'next/navigation'
import { formatDate } from '@/lib/utils'
import Image from 'next/image'

interface Props {
  settings: any
}

export function PengaturanClient({ settings }: Props) {
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [uploadingLogo, setUploadingLogo] = useState(false)
  const [form, setForm] = useState({
    nama_sekolah: settings?.nama_sekolah ?? '',
    singkatan: settings?.singkatan ?? '',
    alamat: settings?.alamat ?? '',
    telepon: settings?.telepon ?? '',
    email: settings?.email ?? '',
    website: settings?.website ?? '',
    kepala_sekolah: settings?.kepala_sekolah ?? '',
    npsn: settings?.npsn ?? '',
  })
  const [logoUrl, setLogoUrl] = useState(settings?.logo_url ?? '')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()
  const router = useRouter()

  async function handleLogoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    // Validasi ukuran dan tipe
    if (file.size > 2 * 1024 * 1024) {
      showToast.error('Ukuran logo maksimal 2MB')
      return
    }
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml'].includes(file.type)) {
      showToast.error('Format logo harus PNG, JPG, atau SVG')
      return
    }

    setUploadingLogo(true)
    const fileName = `logo-${Date.now()}.${file.name.split('.').pop()}`

    const { error: uploadError } = await supabase.storage
      .from('school-assets')
      .upload(fileName, file, { upsert: true })

    if (uploadError) {
      showToast.error('Gagal upload logo')
      setUploadingLogo(false)
      return
    }

    const { data: { publicUrl } } = supabase.storage
      .from('school-assets')
      .getPublicUrl(fileName)

    // Update logo_url di database
    const { error: updateError } = await supabase
      .from('school_settings')
      .update({ logo_url: publicUrl })
      .eq('id', settings.id)

    if (updateError) {
      showToast.error('Gagal menyimpan logo')
      setUploadingLogo(false)
      return
    }

    setLogoUrl(publicUrl)
    showToast.success('Logo berhasil diupload!')
    setUploadingLogo(false)
    router.refresh()
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const { error } = await supabase
      .from('school_settings')
      .update({
        nama_sekolah: form.nama_sekolah,
        singkatan: form.singkatan,
        alamat: form.alamat,
        telepon: form.telepon,
        email: form.email,
        website: form.website,
        kepala_sekolah: form.kepala_sekolah,
        npsn: form.npsn,
      })
      .eq('id', settings.id)

    if (error) {
      showToast.error('Gagal menyimpan pengaturan')
      setLoading(false)
      return
    }

    showToast.success('Pengaturan sekolah berhasil disimpan!')
    setIsEditing(false)
    setLoading(false)
    router.refresh()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Pengaturan Sekolah</h1>
        <p className="text-muted-foreground mt-1">Konfigurasi informasi sekolah dan sistem</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Left — Form Informasi Sekolah */}
        <Card className="border border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Settings size={18} className="text-primary" />
                <CardTitle className="text-base">Informasi Sekolah</CardTitle>
              </div>
              {!isEditing ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2"
                  onClick={() => setIsEditing(true)}
                >
                  <Pencil size={14} /> Edit
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsEditing(false)}
                >
                  <X size={14} />
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            {/* Logo Upload */}
            <div className="space-y-2">
              <Label className="flex items-center gap-2">
                <Upload size={14} /> Logo Sekolah
              </Label>
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-lg border-2 border-dashed border-border flex items-center justify-center overflow-hidden bg-muted/30">
                  {logoUrl ? (
                    <Image
                      src={logoUrl}
                      alt="Logo"
                      width={64}
                      height={64}
                      className="object-contain w-full h-full"
                    />
                  ) : (
                    <Building2 size={24} className="text-muted-foreground" />
                  )}
                </div>
                <div className="space-y-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploadingLogo}
                  >
                    <Upload size={14} />
                    {uploadingLogo ? 'Mengupload...' : 'Upload Logo'}
                  </Button>
                  <p className="text-xs text-muted-foreground">PNG, JPG, SVG. Maks 2MB</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleLogoUpload}
                />
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {/* Nama Sekolah */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Building2 size={14} /> Nama Sekolah/Instansi
                </Label>
                <Input
                  value={form.nama_sekolah}
                  onChange={e => setForm({ ...form, nama_sekolah: e.target.value })}
                  disabled={!isEditing}
                  placeholder="SMK Negeri 1 Surabaya"
                />
              </div>

              {/* Alamat */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Building2 size={14} /> Alamat Lengkap
                </Label>
                <textarea
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm resize-none disabled:opacity-60 disabled:cursor-not-allowed"
                  rows={3}
                  value={form.alamat}
                  onChange={e => setForm({ ...form, alamat: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Jl. SMEA No.4, Sawahan..."
                />
              </div>

              {/* Telepon & Email */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Phone size={14} /> Telepon
                  </Label>
                  <Input
                    value={form.telepon}
                    onChange={e => setForm({ ...form, telepon: e.target.value })}
                    disabled={!isEditing}
                    placeholder="031-5678910"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail size={14} /> Email
                  </Label>
                  <Input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    disabled={!isEditing}
                    placeholder="info@sekolah.sch.id"
                  />
                </div>
              </div>

              {/* Website */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Globe size={14} /> Website
                </Label>
                <Input
                  value={form.website}
                  onChange={e => setForm({ ...form, website: e.target.value })}
                  disabled={!isEditing}
                  placeholder="www.sekolah.sch.id"
                />
              </div>

              {/* Kepala Sekolah */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <User size={14} /> Kepala Sekolah
                </Label>
                <Input
                  value={form.kepala_sekolah}
                  onChange={e => setForm({ ...form, kepala_sekolah: e.target.value })}
                  disabled={!isEditing}
                  placeholder="Drs. H. Sutrisno, M.Pd."
                />
              </div>

              {/* NPSN */}
              <div className="space-y-2">
                <Label className="flex items-center gap-2">
                  <Hash size={14} /> NPSN (Nomor Pokok Sekolah Nasional)
                </Label>
                <Input
                  value={form.npsn}
                  onChange={e => setForm({ ...form, npsn: e.target.value })}
                  disabled={!isEditing}
                  placeholder="20567890"
                />
              </div>

              {settings?.updated_at && (
                <p className="text-xs text-muted-foreground">
                  Terakhir diperbarui: {formatDate(settings.updated_at, 'dd MMMM yyyy')} pukul{' '}
                  {new Date(settings.updated_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                </p>
              )}

              {isEditing && (
                <Button type="submit" className="w-full gap-2" disabled={loading}>
                  <Save size={16} />
                  {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Right — Preview */}
        <div className="space-y-4">
          {/* Preview Tampilan */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Eye size={16} className="text-primary" />
                <CardTitle className="text-sm">Preview Tampilan</CardTitle>
              </div>
              <p className="text-xs text-muted-foreground">
                Pratinjau bagaimana informasi sekolah akan ditampilkan
              </p>
            </CardHeader>
          </Card>

          {/* Dashboard Header Preview */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Monitor size={16} className="text-primary" />
                <CardTitle className="text-sm">Dashboard Header</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border border-border">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center overflow-hidden shrink-0">
                  {logoUrl ? (
                    <Image src={logoUrl} alt="Logo" width={40} height={40} className="object-contain" />
                  ) : (
                    <Building2 size={18} className="text-primary" />
                  )}
                </div>
                <div>
                  <p className="font-semibold text-sm">{form.nama_sekolah || 'Nama Sekolah'}</p>
                  <p className="text-xs text-muted-foreground">Sistem Informasi Magang</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Header Rapor/Sertifikat Preview */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-emerald-500" />
                <CardTitle className="text-sm">Header Rapor/Sertifikat</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border border-border rounded-lg p-4 text-center space-y-1">
                <div className="flex items-center justify-center gap-4 mb-2">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center overflow-hidden">
                    {logoUrl ? (
                      <Image src={logoUrl} alt="Logo" width={48} height={48} className="object-contain" />
                    ) : (
                      <Building2 size={20} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="text-left">
                    <p className="font-bold text-base">{form.nama_sekolah || 'Nama Sekolah'}</p>
                    {form.alamat && <p className="text-xs text-muted-foreground">{form.alamat}</p>}
                    <div className="flex gap-3 text-xs text-muted-foreground mt-0.5">
                      {form.telepon && <span>Telp: {form.telepon}</span>}
                      {form.email && <span>Email: {form.email}</span>}
                    </div>
                    {form.website && <p className="text-xs text-muted-foreground">Web: {form.website}</p>}
                  </div>
                </div>
                <div className="border-t-2 border-b border-foreground/20 pt-1">
                  <p className="font-bold text-sm tracking-widest">SERTIFIKAT MAGANG</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Dokumen Cetak Preview */}
          <Card className="border border-border">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-2">
                <Printer size={16} className="text-purple-500" />
                <CardTitle className="text-sm">Dokumen Cetak</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="border border-border rounded-lg p-4 space-y-2">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded bg-muted flex items-center justify-center overflow-hidden shrink-0">
                    {logoUrl ? (
                      <Image src={logoUrl} alt="Logo" width={40} height={40} className="object-contain" />
                    ) : (
                      <Building2 size={16} className="text-muted-foreground" />
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <p className="font-bold text-sm">{form.nama_sekolah || 'Nama Sekolah'}</p>
                    {form.npsn && <p className="text-xs text-muted-foreground">NPSN: {form.npsn}</p>}
                    {form.alamat && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>📍</span><span>{form.alamat}</span>
                      </div>
                    )}
                    {form.telepon && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>📞</span><span>{form.telepon}</span>
                      </div>
                    )}
                    {form.email && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>✉</span><span>{form.email}</span>
                      </div>
                    )}
                    {form.kepala_sekolah && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <span>👤</span><span>Kepala Sekolah: {form.kepala_sekolah}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Info Penggunaan */}
          <Card className="border border-border">
            <CardContent className="p-4 space-y-2">
              <p className="text-sm font-medium text-primary">Informasi Penggunaan:</p>
              <div className="space-y-1.5">
                {[
                  { icon: <Monitor size={12} />, label: 'Dashboard:', desc: 'Logo dan nama sekolah ditampilkan di header navigasi', color: 'text-primary' },
                  { icon: <FileText size={12} />, label: 'Rapor/Sertifikat:', desc: 'Informasi lengkap sebagai kop dokumen resmi', color: 'text-emerald-500' },
                  { icon: <Printer size={12} />, label: 'Dokumen Cetak:', desc: 'Footer atau header pada laporan yang dicetak', color: 'text-purple-500' },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs">
                    <span className={`mt-0.5 ${item.color}`}>{item.icon}</span>
                    <span>
                      <span className={`font-medium ${item.color}`}>{item.label}</span>
                      {' '}{item.desc}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}