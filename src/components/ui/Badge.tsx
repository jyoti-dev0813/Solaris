import type { ReactNode } from 'react'
import { cn } from '../../utils/cn'

export function Badge({
  children,
  tone = 'cyan',
}: {
  children: ReactNode
  tone?: 'cyan' | 'orange' | 'green' | 'purple' | 'muted'
}) {
  const tones = {
    cyan: 'bg-cyan/10 text-cyan border-cyan/20',
    orange: 'bg-solar/10 text-solar border-solar/20',
    green: 'bg-success/10 text-success border-success/20',
    purple: 'bg-purple/10 text-purple border-purple/20',
    muted: 'bg-white/5 text-muted border-white/10',
  }
  return (
    <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium', tones[tone])}>
      {children}
    </span>
  )
}
