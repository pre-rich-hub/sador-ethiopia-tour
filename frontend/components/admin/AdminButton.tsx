import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/cn'

export type AdminButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost'

const variants: Record<AdminButtonVariant, string> = {
  primary: 'bg-sun text-ink hover:bg-sun-deep',
  secondary: 'border border-ink/20 bg-paper text-ink hover:border-ink hover:bg-sand-deep',
  danger: 'border border-clay/30 bg-clay/10 text-clay hover:bg-clay hover:text-paper',
  ghost: 'text-ink hover:bg-ink/5',
}

export function adminButtonClass(variant: AdminButtonVariant = 'primary', className?: string) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    className,
  )
}

export function AdminButton({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: AdminButtonVariant
  children: ReactNode
}) {
  return (
    <button className={adminButtonClass(variant, className)} {...props}>
      {children}
    </button>
  )
}
