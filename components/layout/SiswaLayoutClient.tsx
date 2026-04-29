'use client'
import { useState, useEffect, useCallback } from 'react'
import { Sidebar } from './Sidebar'
import { Header } from './Header'
import { createClient } from '@/lib/supabase/client'
import { Notifikasi, Profile } from '@/lib/types'

interface Props {
  children: React.ReactNode
  profile: Profile
  settings: { nama_sekolah: string; logo_url?: string } | null
}

export function SiswaLayoutClient({ children, profile, settings }: Props) {
  const [notifications, setNotifications] = useState<Notifikasi[]>([])
  const supabase = createClient()

  const fetchNotifications = useCallback(async () => {
    const { data } = await supabase
      .from('notifikasi')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .limit(20)
    if (data) setNotifications(data)
  }, [supabase, profile.id])

  useEffect(() => {
    fetchNotifications()
    const channel = supabase
      .channel('notifikasi-siswa')
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifikasi',
        filter: `user_id=eq.${profile.id}`,
      }, () => fetchNotifications())
      .subscribe()
    return () => { supabase.removeChannel(channel) }
  }, [fetchNotifications, supabase, profile.id])

  async function markAllRead() {
    await supabase
      .from('notifikasi')
      .update({ is_read: true })
      .eq('user_id', profile.id)
    fetchNotifications()
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Sidebar
        role="siswa"
        schoolName={settings?.nama_sekolah}
        logoUrl={settings?.logo_url}
      />
      <Header
        schoolName={settings?.nama_sekolah ?? 'SIMMAS'}
        userName={profile.nama}
        userRole="siswa"
        notifications={notifications}
        onMarkAllRead={markAllRead}
      />
      <main className="pt-16 lg:pl-64 md:pl-16 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 max-w-400 mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}