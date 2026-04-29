export type UserRole = 'admin' | 'guru' | 'siswa'
export type MagangStatus = 'pending' | 'aktif' | 'selesai' | 'dibatalkan'
export type JurnalStatus = 'menunggu' | 'disetujui' | 'ditolak'
export type DudiStatus = 'aktif' | 'tidak_aktif'

export interface Profile {
  id: string
  email: string
  nama: string
  role: UserRole
  avatar_url?: string
  is_active: boolean
  created_at: string
}

export interface SchoolSettings {
  id: string
  nama_sekolah: string
  singkatan?: string
  alamat?: string
  telepon?: string
  email?: string
  website?: string
  kepala_sekolah?: string
  npsn?: string
  logo_url?: string
  updated_at: string
}

export interface Guru {
  id: string
  user_id: string
  nip?: string
  nama: string
  mata_pelajaran?: string
  telepon?: string
  email?: string
  status: string
}

export interface Siswa {
  id: string
  user_id: string
  nis: string
  nama: string
  kelas?: string
  jurusan?: string
  telepon?: string
  email?: string
  guru_id?: string
  status: string
  guru?: Guru
}

export interface Dudi {
  id: string
  nama_perusahaan: string
  alamat?: string
  telepon?: string
  email?: string
  website?: string
  penanggung_jawab?: string
  status: DudiStatus
}

export interface Magang {
  id: string
  siswa_id: string
  dudi_id: string
  guru_id?: string
  tanggal_mulai?: string
  tanggal_selesai?: string
  status: MagangStatus
  nilai?: number
  catatan_guru?: string
  created_at: string
  // Joined fields
  siswa?: Siswa
  dudi?: Dudi
  guru?: Guru
}

export interface Jurnal {
  id: string
  magang_id: string
  siswa_id: string
  tanggal: string
  kegiatan: string
  kendala?: string
  status: JurnalStatus
  catatan_guru?: string
  created_at: string
  // Joined
  siswa?: Siswa
  magang?: Magang & { dudi?: Dudi }
}

export interface Notifikasi {
  id: string
  user_id: string
  judul: string
  pesan: string
  tipe: string
  is_read: boolean
  link?: string
  created_at: string
}

export interface ActivityLog {
  id: string
  user_id?: string
  action: string
  entity_type?: string
  entity_id?: string
  description?: string
  metadata?: Record<string, unknown>
  created_at: string
  profiles?: Profile
}