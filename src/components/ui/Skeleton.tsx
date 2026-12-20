export function Skeleton({ className = 'h-24' }: { className?: string }) {
  return <div className={`animate-pulse rounded-3xl bg-white/5 ${className}`} />
}
