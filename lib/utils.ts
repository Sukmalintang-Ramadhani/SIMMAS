import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, formatDistanceToNow } from 'date-fns'
import { id } from 'date-fns/locale'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date | null, fmt = 'dd MMM yyyy') {
  if (!date) return '-'
  return format(new Date(date), fmt, { locale: id })
}

export function formatRelative(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true, locale: id })
}

export function getStatusColor(status: string) {
  const map: Record<string, string> = {
    aktif: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    pending: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    menunggu: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    selesai: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
    dibatalkan: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    ditolak: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    disetujui: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    tidak_aktif: 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400',
  }
  return map[status] ?? 'bg-gray-100 text-gray-600'
}

export function getStatusLabel(status: string) {
  const map: Record<string, string> = {
    aktif: 'Aktif',
    pending: 'Menunggu Konfirmasi',
    menunggu: 'Menunggu',
    selesai: 'Selesai',
    dibatalkan: 'Dibatalkan',
    ditolak: 'Ditolak',
    disetujui: 'Disetujui',
    tidak_aktif: 'Tidak Aktif',
  }
  return map[status] ?? status
}

export async function logActivity(
  supabase: ReturnType<typeof import('./supabase/client').createClient>,
  action: string,
  entityType?: string,
  entityId?: string,
  description?: string,
  metadata?: Record<string, unknown>
) {
  await supabase.from('activity_logs').insert({
    action,
    entity_type: entityType,
    entity_id: entityId,
    description,
    metadata,
  })
}