import createMiddleware from 'next-intl/middleware'
import { NextResponse, type NextRequest } from 'next/server'
import { routing } from './i18n/routing'

const handleIntl = createMiddleware(routing)

export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  const isLogin = pathname === '/login' || pathname.startsWith('/login/')

  if (isAdmin || isLogin) {
    const cookieName = process.env.ADMIN_COOKIE_NAME ?? 'admin_session'
    const authenticated = Boolean(request.cookies.get(cookieName)?.value)
    const sessionExpired = request.nextUrl.searchParams.get('session') === 'expired'

    // No cookie on an admin page: send to the login screen.
    if (isAdmin && !authenticated) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    // A signed-in visitor landing on /login goes straight to the dashboard,
    // unless the server guard flagged their cookie as expired.
    if (isLogin && authenticated && !sessionExpired) {
      return NextResponse.redirect(new URL('/admin', request.url))
    }
    return NextResponse.next()
  }

  // Every non-admin, non-login path keeps the exact next-intl behavior it had.
  return handleIntl(request)
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
