import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'
import { routing } from './i18n/routing'

const handleIntl = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const cookieName = process.env.ADMIN_COOKIE_NAME ?? 'admin_session'
    const authenticated = Boolean(request.cookies.get(cookieName)?.value)
    const sessionExpired = request.nextUrl.searchParams.get('session') === 'expired'

    if (!authenticated && pathname !== '/admin/login') {
      return NextResponse.redirect(new URL('/admin/login', request.url))
    }
    if (authenticated && pathname === '/admin/login' && !sessionExpired) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
    return NextResponse.next()
  }

  // Every non-admin path keeps the exact next-intl behavior it had before.
  return handleIntl(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
