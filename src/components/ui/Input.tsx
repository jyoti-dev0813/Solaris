import type { InputHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
}

export function Input({ label, className, id, ...props }: InputProps) {
  const inputId = id ?? props.name
  return (
    <label className="flex flex-col gap-1 text-xs text-muted">
      {label ? <span>{label}</span> : null}
      <input
        id={inputId}
        className={cn(
          'min-h-11 rounded-xl border border-white/10 bg-bg-secondary px-3 text-sm text-text outline-none focus:border-cyan/50',
          className,
        )}
        {...props}
      />
    </label>
  )
}
