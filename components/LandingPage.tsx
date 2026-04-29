'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  GraduationCap, Users, MapPin, FileText,
  LayoutDashboard, Building2, Printer,
  ArrowRight, Check, Menu, X,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FaInstagram, FaGithub, FaExternalLinkAlt } from 'react-icons/fa'

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div className="min-h-screen bg-white text-gray-900 font-sans">

      {/* NAVBAR */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-sm shadow-sm' : 'bg-white'} border-b border-gray-100`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                <GraduationCap size={18} className="text-white" />
              </div>
              <span className="font-bold text-lg text-gray-900">SIMMAS</span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center gap-8">
              {['Home', 'Features', 'About', 'Contact'].map(item => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
                >
                  {item}
                </a>
              ))}
            </div>

            {/* CTA */}
            <div className="hidden md:flex items-center gap-3">
              <Link href="/login">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-5">
                  Log in
                </Button>
              </Link>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          {/* Mobile menu */}
          {menuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100 space-y-3">
              {['Home', 'Features', 'About', 'Contact'].map(item => (
                <a
                  key={item}
                  href={`#${item.toLowerCase()}`}
                  className="block text-sm text-gray-600 hover:text-gray-900 py-1"
                  onClick={() => setMenuOpen(false)}
                >
                  {item}
                </a>
              ))}
              <Link href="/login" onClick={() => setMenuOpen(false)}>
                <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white mt-2">
                  Log in
                </Button>
              </Link>
            </div>
          )}
        </div>
      </nav>

      {/* HERO */}
      <section id="home" className="pt-16 min-h-screen flex items-center bg-linear-to-br from-blue-50 via-indigo-50 to-white relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-200/40 rounded-full blur-3xl" />
        <div className="absolute bottom-20 left-10 w-56 h-56 bg-indigo-200/30 rounded-full blur-3xl" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-blue-100 shadow-sm text-sm text-gray-600 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              Platform Magang Siswa SMK
            </div>

            {/* Heading */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-gray-900 leading-tight mb-6">
              Kelola Program Magang{' '}
              <span className="text-blue-600">Lebih Cerdas</span>
            </h1>

            <p className="text-lg sm:text-xl text-gray-500 leading-relaxed mb-10 max-w-2xl mx-auto">
              SIMMAS menghubungkan siswa, guru pembimbing, dan perusahaan mitra dalam satu sistem yang modern, transparan, dan mudah digunakan.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/register">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-base gap-2 h-auto rounded-xl">
                  Mulai Sekarang <ArrowRight size={18} />
                </Button>
              </Link>
              <a href="#features">
                <Button variant="outline" className="px-8 py-3 text-base h-auto rounded-xl border-gray-200 hover:bg-gray-50">
                  Pelajari Lebih Lanjut
                </Button>
              </a>
            </div>
          </div>

          {/* Hero illustration — dashboard mockup cards */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-2xl mx-auto opacity-60">
            {[
              { label: 'Total Siswa', value: '150', color: 'bg-blue-50' },
              { label: 'DUDI Mitra', value: '45', color: 'bg-emerald-50' },
              { label: 'Siswa Magang', value: '120', color: 'bg-orange-50' },
              { label: 'Logbook', value: '85', color: 'bg-purple-50' },
            ].map((card, i) => (
              <div key={i} className={`${card.color} rounded-xl p-4 border border-white shadow-sm`}>
                <div className="h-2 w-8 bg-gray-200 rounded mb-2" />
                <div className="h-6 w-12 bg-blue-300/50 rounded mb-1" />
                <div className="h-2 w-16 bg-gray-200 rounded" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">Fitur Utama</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">Semua yang Anda Butuhkan</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              SIMMAS menyediakan infrastruktur digital yang solid dari tahap penempatan hingga pelaporan akhir magang.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: <Users size={22} className="text-blue-600" />,
                title: 'Manajemen Data Siswa',
                desc: 'Kelola profil, penempatan, dan status magang setiap siswa secara terpusat.',
              },
              {
                icon: <MapPin size={22} className="text-blue-600" />,
                title: 'Monitoring Kegiatan',
                desc: 'Pantau kehadiran dan progres harian siswa secara real-time dari mana saja.',
              },
              {
                icon: <FileText size={22} className="text-blue-600" />,
                title: 'Logbook Digital',
                desc: 'Pencatatan jurnal kegiatan harian siswa yang terstruktur dan dapat divalidasi.',
              },
              {
                icon: <LayoutDashboard size={22} className="text-blue-600" />,
                title: 'Dashboard Guru Pembimbing',
                desc: 'Antarmuka khusus guru untuk memantau siswa bimbingan dan memberikan catatan.',
              },
              {
                icon: <Building2 size={22} className="text-blue-600" />,
                title: 'Portal Perusahaan Mitra',
                desc: 'Akses mandiri bagi DUDI untuk mencatat absensi dan memberikan evaluasi performa.',
              },
              {
                icon: <Printer size={22} className="text-blue-600" />,
                title: 'Laporan & Export PDF',
                desc: 'Hasilkan laporan akhir magang yang komprehensif dan siap cetak dalam hitungan detik.',
              },
            ].map((f, i) => (
              <div key={i} className="group p-6 rounded-2xl border border-gray-100 hover:border-blue-100 hover:shadow-md transition-all duration-200 bg-white">
                <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-5 group-hover:bg-blue-100 transition-colors">
                  {f.icon}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="about" className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">Cara Kerja</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900">Alur Sistem yang Jelas</h2>
          </div>

          <div className="relative">
            {/* Connector line desktop */}
            <div className="hidden lg:block absolute top-10 left-1/4 right-1/4 h-0.5 bg-blue-200 z-0" style={{ left: '12.5%', right: '12.5%' }} />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative z-10">
              {[
                {
                  num: '01',
                  title: 'Daftar / Login',
                  desc: 'Siswa, guru, dan perwakilan perusahaan mendaftar dan masuk ke platform sesuai peran masing-masing.'
                },
                {
                  num: '02',
                  title: 'Input Data Magang',
                  desc: 'Admin sekolah mengatur jadwal, penempatan, dan mencocokan siswa dengan perusahaan mitra.',
                },
                {
                  num: '03',
                  title: 'Monitoring Kegiatan',
                  desc: 'Siswa mencatat logbook harian, guru memvalidasi, dan perusahaan merekam kehadiran.',
                },
                {
                  num: '04',
                  title: 'Laporan & Evaluasi',
                  desc: 'Semua pihak memberikan penilaian akhir dan sistem menghasilkan laporan magang otomatis.',
                  },
              ].map((step, i) => (
                <div key={i} className="text-center">
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5 text-xl font-black border-2 border-blue-100 bg-white text-blue-600 hover:bg-blue-600 hover:text-white hover:border-blue-600 hover:shadow-lg hover:shadow-blue-200 transition-all duration-200 cursor-pointer">
                    {step.num}
                  </div>
                  <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BENEFITS */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-blue-600 font-semibold text-sm uppercase tracking-widest mb-3">Manfaat</p>
            <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-4">Dirancang untuk Semua Pihak</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Setiap aktor dalam ekosistem magang mendapatkan nilai nyata dari SIMMAS.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                role: 'Siswa',
                desc: 'Pengalaman magang yang lebih terstruktur dan terdokumentasi.',
                items: ['Logbook digital yang mudah diisi', 'Informasi penempatan yang transparan', 'Akses ke catatan penilaian instruktur'],
              },
              {
                role: 'Guru Pembimbing',
                desc: 'Monitoring efektif tanpa perlu kunjungan langsung.',
                items: ['Dashboard pemantauan real-time', 'Validasi logbook mudah dan cepat', 'Rekap nilai akhir otomatis'],
              },
              {
                role: 'Sekolah',
                desc: 'Manajemen program magang dari satu platform.',
                items: ['Data siswa dan DUDI tersentralisasi', 'Laporan kegiatan satu pintu', 'Mendukung kelengkapan akreditasi'],
              },
              {
                role: 'Perusahaan Mitra',
                desc: 'Kolaborasi yang lebih terorganisir dengan pihak sekolah.',
                items: ['Absensi digital berbasis sistem', 'Komunikasi terarah dengan guru', 'Penilaian siswa magang yang terstandar'],
              },
            ].map((b, i) => (
              <div key={i} className="p-6 rounded-2xl border border-gray-100 bg-white hover:shadow-md transition-shadow">
                <h3 className="font-bold text-gray-900 text-lg mb-1">{b.role}</h3>
                <p className="text-sm text-gray-500 mb-4 pb-4 border-b border-gray-100">{b.desc}</p>
                <ul className="space-y-2">
                  {b.items.map((item, j) => (
                    <li key={j} className="flex items-start gap-2 text-sm text-gray-600">
                      <Check size={14} className="text-blue-600 mt-0.5 shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="contact" className="py-24 bg-gray-50 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-linear-to-br from-blue-600 to-indigo-700 rounded-3xl p-12 text-center text-white relative overflow-hidden">
            {/* bg decorations */}
            <div className="absolute top-0 left-0 w-40 h-40 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2" />
            <div className="absolute bottom-0 right-0 w-56 h-56 bg-white/5 rounded-full translate-x-1/4 translate-y-1/4" />

            <div className="relative z-10">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">
                Siap Digitalisasi Program Magang Anda?
              </h2>
              <p className="text-blue-100 text-lg mb-8 max-w-xl mx-auto">
                Bergabunglah dan kelola kegiatan PKL/magang siswa secara profesional, transparan, dan terukur.
              </p>
              <Link href="/register">
                <button className="bg-white text-blue-700 font-bold px-8 py-3.5 rounded-xl hover:bg-blue-50 transition-colors inline-flex items-center gap-2">
                  Mulai Gunakan SIMMAS <ArrowRight size={18} />
                </button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-400 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                  <GraduationCap size={18} className="text-white" />
                </div>
                <span className="font-bold text-white text-lg">SIMMAS</span>
              </div>
              <p className="text-sm leading-relaxed mb-5">
                Sistem informasi terpadu untuk manajemen dan pelaporan program magang siswa SMK secara profesional.
              </p>
              <div className="flex items-center gap-3">
                {[
                  { icon: <FaInstagram size={16} />, href: '#' },
                  { icon: <FaGithub size={16} />, href: '#' },
                  { icon: <FaExternalLinkAlt size={16} />, href: '#' },
                ].map((s, i) => (
                  <a
                    key={i}
                    href={s.href}
                    className="w-9 h-9 rounded-lg bg-gray-800 flex items-center justify-center hover:bg-gray-700 transition-colors"
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* Links */}
            {[
              {
                title: 'PRODUCT',
                links: ['Features', 'How it Works', 'Benefits'],
              },
              {
                title: 'PLATFORM',
                links: ['Login', 'Dokumentasi', 'Panduan Pengguna'],
              },
              {
                title: 'PROYEK',
                links: ['Tes PKL', 'SMKN 8 Malang', 'Powered by UBIG'],
              },
            ].map((col, i) => (
              <div key={i}>
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">{col.title}</p>
                <ul className="space-y-2.5">
                  {col.links.map((link, j) => (
                    <li key={j}>
                      <a
                        href="#"
                        className={`text-sm hover:text-white transition-colors ${link === 'Powered by UBIG' ? 'text-blue-400 font-medium' : ''}`}
                      >
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom */}
          <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-sm">© 2026 SIMMAS. All rights reserved.</p>
            <div className="flex items-center gap-6 text-sm">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}