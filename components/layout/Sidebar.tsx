'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { UserRole } from '@/lib/types'
import {
  LayoutDashboard, Users, GraduationCap, Building2,
  BookOpen, UserCog, ClipboardList, Settings,
  Briefcase, BookMarked, CheckSquare, X, Menu
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'

interface NavItem {
  href: string
  label: string
  sublabel: string
  icon: React.ReactNode
}

const navItems: Record<UserRole, NavItem[]> = {
  admin: [
    { href: '/admin/dashboard', label: 'Dashboard', sublabel: 'Ringkasan sistem', icon: <LayoutDashboard size={18} /> },
    { href: '/admin/siswa', label: 'Siswa', sublabel: 'Manajemen siswa', icon: <Users size={18} /> },
    { href: '/admin/guru', label: 'Guru', sublabel: 'Manajemen guru', icon: <GraduationCap size={18} /> },
    { href: '/admin/dudi', label: 'DUDI', sublabel: 'Perusahaan mitra', icon: <Building2 size={18} /> },
    { href: '/admin/magang', label: 'Magang', sublabel: 'Penempatan magang', icon: <Briefcase size={18} /> },
    { href: '/admin/pengguna', label: 'Pengguna', sublabel: 'Manajemen user', icon: <UserCog size={18} /> },
    { href: '/admin/activity-logs', label: 'Activity Logs', sublabel: 'Riwayat aktivitas', icon: <ClipboardList size={18} /> },
    { href: '/admin/pengaturan', label: 'Pengaturan', sublabel: 'Konfigurasi sistem', icon: <Settings size={18} /> },
  ],
  guru: [
    { href: '/guru/dashboard', label: 'Dashboard', sublabel: 'Ringkasan aktivitas', icon: <LayoutDashboard size={18} /> },
    { href: '/guru/magang', label: 'Magang', sublabel: 'Kelola magang siswa', icon: <Briefcase size={18} /> },
    { href: '/guru/approval-jurnal', label: 'Approval Jurnal', sublabel: 'Review jurnal harian', icon: <CheckSquare size={18} /> },
  ],
  siswa: [
    { href: '/siswa/dashboard', label: 'Dashboard', sublabel: 'Ringkasan aktivitas', icon: <LayoutDashboard size={18} /> },
    { href: '/siswa/jurnal', label: 'Jurnal Harian', sublabel: 'Catatan harian', icon: <BookMarked size={18} /> },
    { href: '/siswa/magang', label: 'Magang', sublabel: 'Data magang saya', icon: <BookOpen size={18} /> },
  ],
}

interface SidebarProps {
  role: UserRole
  schoolName?: string
  logoUrl?: string
}

export function Sidebar({ role, schoolName = 'SIMMAS', logoUrl }: SidebarProps) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const items = navItems[role]

  // Close sidebar on route change (mobile)
  useEffect(() => { setIsOpen(false) }, [pathname])

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo & App Name */}
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center overflow-hidden shrink-0">
            {typeof logoUrl === 'string' && logoUrl.startsWith('http') ? (
              <Image
                src={logoUrl}
                alt="Logo"
                width={36}
                height={36}
              />
            ) : (
              <GraduationCap size={20} className="text-primary-foreground" />
            )}
          </div>
          <div>
            <p className="text-sm font-bold text-foreground leading-tight">SIMMAS</p>
            <p className="text-xs text-muted-foreground">
              Panel {role.charAt(0).toUpperCase() + role.slice(1)}
            </p>
          </div>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-3 overflow-y-auto">
        <ul className="space-y-1">
          {items.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group',
                    isActive
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                >
                  <span className={cn(
                    'shrink-0 transition-colors',
                    isActive ? 'text-primary' : 'text-muted-foreground group-hover:text-foreground'
                  )}>
                    {item.icon}
                  </span>
                  <span className="hidden lg:block">
                    <span className="block text-sm leading-tight">{item.label}</span>
                    <span className="block text-xs text-muted-foreground leading-tight">{item.sublabel}</span>
                  </span>
                  {/* Active indicator */}
                  {isActive && (
                    <div className="ml-auto hidden lg:block w-1 h-5 rounded-full bg-primary" />
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <p className="text-xs text-muted-foreground hidden lg:block">UKK SMK Project</p>
        <p className="text-xs text-muted-foreground hidden lg:block">Powered by UBIG</p>
      </div>
    </div>
  )

  return (
    <>
      {/* Mobile Hamburger */}
      <Button
        variant="ghost"
        size="icon"
        className="fixed top-3 left-3 z-50 lg:hidden"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X size={20} /> : <Menu size={20} />}
      </Button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar — Desktop (fixed) + Mobile (slide-in) */}
      <aside className={cn(
        'fixed left-0 top-0 z-40 h-full bg-background border-r border-border transition-all duration-300',
        // Desktop: selalu terlihat, lebar normal
        'lg:w-64 lg:translate-x-0',
        // Tablet: collapsed (hanya icon)
        'md:w-16 md:translate-x-0',
        // Mobile: slide dari kiri, lebar penuh kalau buka
        isOpen ? 'w-64 translate-x-0' : 'w-0 -translate-x-full md:translate-x-0'
      )}>
        <SidebarContent />
      </aside>
    </>
  )
}