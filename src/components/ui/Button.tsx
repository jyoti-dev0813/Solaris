import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '../../utils/cn'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  icon?: ReactNode
}

const styles: Record<Variant, string> = {
  primary:
    'bg-cyan text-[#041018] font-semibold shadow-[0_0_24px_rgba(0,229,255,0.22)] hover:brightness-110',
  secondary:
    'bg-white/5 text-text border border-white/10 hover:border-cyan/40 hover:bg-white/8',
  ghost: 'bg-transparent text-muted hover:text-text hover:bg-white/5',
  danger: 'bg-solar/15 text-solar border border-solar/30 hover:bg-solar/25',
}

export function Button({ variant = 'primary', icon, className, children, ...props }: ButtonProps) {
  return (
    <button
      className={cn(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-50',
        styles[variant],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  )
}
