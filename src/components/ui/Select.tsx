import type { SelectHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

interface Option {
  value: string
  label: string
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  options: Option[]
}

export function Select({ label, options, className, id, ...props }: SelectProps) {
  const selectId = id ?? props.name
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs text-muted">
      {label ? <span>{label}</span> : null}
      <select
        id={selectId}
        className={cn(
          'min-h-11 rounded-xl border border-white/10 bg-bg-secondary px-3 text-sm text-text outline-none focus:border-cyan/50',
          className,
        )}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
