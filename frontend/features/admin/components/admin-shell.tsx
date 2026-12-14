import { AdminSidebar } from './sidebar'
import { ToastProvider } from '@/components/admin/Toast'

export function AdminShell({ children }: { children: React.ReactNode }) {
  // Fixed overlay: the admin lives inside the private route group, so we paint
  // over the public marketing chrome instead of altering it.
  return (
    <div className="fixed inset-0 z-[60] flex bg-background">
      <AdminSidebar />
      <main className="h-full flex-1 overflow-y-auto px-5 py-8 sm:px-8">
        <ToastProvider>{children}</ToastProvider>
      </main>
    </div>
  )
}
