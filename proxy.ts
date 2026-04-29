import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const pathname = request.nextUrl.pathname

  // ===============================
  // 1. Belum login → paksa ke login
  // ===============================
  if (
    !user &&
    !pathname.startsWith('/login') &&
    !pathname.startsWith('/register') &&
    pathname !== '/'
  ) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // ===============================
  // 2. SUDAH LOGIN → hanya redirect dari ROOT
  // ===============================
  if (user && pathname === '/') {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role === 'admin') return NextResponse.redirect(new URL('/admin/dashboard', request.url))
    if (profile?.role === 'guru') return NextResponse.redirect(new URL('/guru/dashboard', request.url))
    if (profile?.role === 'siswa') return NextResponse.redirect(new URL('/siswa/dashboard', request.url))
  }

  // ===============================
  // 3. ROLE GUARD (tidak berubah)
  // ===============================
  if (user && pathname.startsWith('/admin')) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user && pathname.startsWith('/guru')) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'guru') return NextResponse.redirect(new URL('/login', request.url))
  }

  if (user && pathname.startsWith('/siswa')) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'siswa') return NextResponse.redirect(new URL('/login', request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}