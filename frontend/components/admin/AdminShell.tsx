'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  CalendarCheck, Images, LayoutDashboard, LogOut, Mail, MapPin, Menu,
  Newspaper, Plane, Settings, Star, Tags, UserRound, Users, X, FolderTree,
} from 'lucide-react'
import { apiFetch, errorMessage } from '@/lib/admin/api'
import { cn } from '@/lib/cn'
import { ToastProvider, useToast } from './Toast'

const groups = [
  {
    label: 'Overview',
    items: [{ href: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Content',
    items: [
      { href: '/admin/tours', label: 'Tours', icon: Plane },
      { href: '/admin/destinations', label: 'Destinations', icon: MapPin },
      { href: '/admin/categories', label: 'Tour categories', icon: Tags },
      { href: '/admin/gallery', label: 'Gallery', icon: Images },
      { href: '/admin/blog', label: 'Blog posts', icon: Newspaper },
      { href: '/admin/blog-categories', label: 'Blog categories', icon: FolderTree },
      { href: '/admin/layover-packages', label: 'Layover packages', icon: Plane },
    ],
  },
  {
    label: 'People',
    items: [
      { href: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
      { href: '/admin/contacts', label: 'Contacts', icon: Mail },
      { href: '/admin/testimonials', label: 'Testimonials', icon: Star },
      { href: '/admin/subscribers', label: 'Subscribers', icon: Users },
    ],
  },
  {
    label: 'System',
    items: [
      { href: '/admin/settings', label: 'Site settings', icon: Settings },
      { href: '/admin/account', label: 'Account', icon: UserRound },
    ],
  },
]

const focusableSelector = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <ShellContent>{children}</ShellContent>
    </ToastProvider>
  )
}

function ShellContent({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const { notify } = useToast()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const asideRef = useRef<HTMLElement>(null)
  const menuRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = (document.activeElement as HTMLElement | null) ?? menuRef.current
    closeRef.current?.focus()

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault()
        setOpen(false)
        return
      }
      if (event.key !== 'Tab') return
      const nodes = asideRef.current?.querySelectorAll<HTMLElement>(focusableSelector)
      if (!nodes?.length) return
      const first = nodes[0]
      const last = nodes[nodes.length - 1]
      if (!asideRef.current?.contains(document.activeElement)) {
        event.preventDefault()
        first.focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      previous?.focus()
    }
  }, [open])

  if (pathname === '/admin/login') return <>{children}</>

  async function logout() {
    setBusy(true)
    try {
      await apiFetch<null>('/auth/logout', { method: 'POST' })
      notify('Signed out', 'success')
      window.location.assign('/admin/login')
    } catch (error) {
      notify(errorMessage(error), 'error')
      setBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-sand font-sans text-ink">
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-ink/50 lg:hidden"
          aria-label="Close navigation"
          onClick={() => setOpen(false)}
        />
      )}
      <aside
        ref={asideRef}
        role={open ? 'dialog' : undefined}
        aria-modal={open || undefined}
        aria-label={open ? 'Admin navigation' : undefined}
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-72 flex-col overflow-y-auto bg-ink px-5 py-6 text-sand transition-transform duration-200',
          open ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0',
        )}
      >
        <div className="mb-8 flex items-center justify-between">
          <Link href="/admin" className="font-serif text-2xl" onClick={() => setOpen(false)}>
            Sador <span className="text-sun">admin</span>
          </Link>
          <button ref={closeRef} type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-full p-1 lg:hidden">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-6">
          {groups.map((group) => (
            <div key={group.label}>
              <p className="mb-2 text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-sand/50">
                {group.label}
              </p>
              <ul className="space-y-1">
                {group.items.map(({ href, label, icon: Icon }) => {
                  const active = href === '/admin' ? pathname === href : pathname.startsWith(href)
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        onClick={() => setOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={cn(
                          'flex items-center gap-3 rounded-full px-4 py-2.5 text-sm transition-colors',
                          active ? 'bg-sun font-semibold text-ink' : 'text-sand/80 hover:bg-sand/10 hover:text-sand',
                        )}
                      >
                        <Icon className="size-4 shrink-0" aria-hidden />
                        {label}
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>
        <button
          type="button"
          onClick={logout}
          disabled={busy}
          className="mt-6 flex items-center gap-3 rounded-full px-4 py-2.5 text-sm text-sand/80 hover:bg-sand/10 hover:text-sand disabled:opacity-50"
        >
          <LogOut className="size-4" aria-hidden />
          {busy ? 'Signing out...' : 'Log out'}
        </button>
      </aside>
      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex items-center gap-4 border-b border-line bg-sand/95 px-5 py-4 backdrop-blur sm:px-8">
          <button
            ref={menuRef}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open navigation"
            className="rounded-full border border-line bg-paper p-2 lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <span className="text-sm text-muted">Sador Ethiopia Tours</span>
          <span className="ml-auto rounded-full border border-line bg-paper px-3 py-1 text-xs text-muted">
            Admin
          </span>
        </header>
        <main className="mx-auto w-full max-w-[1400px] px-5 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  )
}
