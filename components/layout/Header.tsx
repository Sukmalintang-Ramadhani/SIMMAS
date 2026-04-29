'use client'
import { useState } from 'react'
import { Bell, LogOut, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from './ThemeToggle'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Notifikasi } from '@/lib/types'
import { formatRelative } from '@/lib/utils'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface HeaderProps {
  schoolName: string
  userName: string
  userRole: string
  notifications: Notifikasi[]
  onMarkAllRead: () => void
}

export function Header({ schoolName, userName, userRole, notifications, onMarkAllRead }: HeaderProps) {
  const router = useRouter()
  const supabase = createClient()
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false)

  const unreadCount = notifications.filter(n => !n.is_read).length
  const initials = userName.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const roleLabel: Record<string, string> = {
    admin: 'Admin',
    guru: 'Guru Pembimbing',
    siswa: 'Siswa',
  }

  async function handleLogout() {
    await supabase.auth.signOut()
    router.push('/login')
    router.refresh()
  }

  return (
    <>
      <header className="fixed top-0 right-0 left-16 lg:left-64 z-30 h-16 bg-background border-b border-border flex items-center px-4 gap-3">
        {/* School info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{schoolName}</p>
          <p className="text-xs text-muted-foreground">Sistem Manajemen Magang Siswa</p>
        </div>

        <ThemeToggle />

        {/* Notifications */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="relative">
              <Bell size={18} />
              {unreadCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-primary">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </Badge>
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80">
            <DropdownMenuLabel className="flex items-center justify-between">
              <span>Notifikasi</span>
              {unreadCount > 0 && (
                <Button variant="ghost" size="sm" className="text-xs h-auto py-0 px-1" onClick={onMarkAllRead}>
                  Tandai semua dibaca
                </Button>
              )}
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <div className="py-8 text-center text-muted-foreground text-sm">
                <Bell size={24} className="mx-auto mb-2 opacity-30" />
                Tidak ada notifikasi
              </div>
            ) : (
              notifications.slice(0, 5).map(notif => (
                <DropdownMenuItem key={notif.id} className={`flex-col items-start gap-1 ${!notif.is_read ? 'bg-accent/50' : ''}`}>
                  <div className="flex items-center gap-2 w-full">
                    {!notif.is_read && <div className="w-2 h-2 rounded-full bg-primary shrink-0" />}
                    <span className="font-medium text-sm">{notif.judul}</span>
                  </div>
                  <p className="text-xs text-muted-foreground pl-4">{notif.pesan}</p>
                  <p className="text-xs text-muted-foreground pl-4">{formatRelative(notif.created_at)}</p>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        {/* User Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2 h-auto py-1.5 px-2">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium leading-tight">{userName}</p>
                <p className="text-xs text-muted-foreground">{roleLabel[userRole] ?? userRole}</p>
              </div>
              <ChevronDown size={14} className="hidden sm:block text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              <p className="font-semibold">{userName}</p>
              <p className="text-xs text-muted-foreground font-normal">{roleLabel[userRole]}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-destructive focus:text-destructive cursor-pointer"
              onClick={() => setShowLogoutConfirm(true)}
            >
              <LogOut size={16} className="mr-2" />
              Keluar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      {/* Logout Confirmation Dialog */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-background rounded-xl p-6 shadow-xl max-w-sm w-full mx-4">
            <h3 className="text-lg font-semibold mb-2">Konfirmasi Keluar</h3>
            <p className="text-muted-foreground text-sm mb-6">Apakah Anda yakin ingin keluar dari sistem?</p>
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={() => setShowLogoutConfirm(false)}>Batal</Button>
              <Button variant="destructive" onClick={handleLogout}>Ya, Keluar</Button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}