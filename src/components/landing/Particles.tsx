import { useMemo } from 'react'

export function Particles() {
  const dots = useMemo(
    () =>
      Array.from({ length: 28 }, (_, index) => ({
        id: index,
        left: `${(index * 37) % 100}%`,
        top: `${(index * 19) % 100}%`,
        delay: `${(index % 8) * 0.4}s`,
        size: 2 + (index % 3),
      })),
    [],
  )

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {dots.map((dot) => (
        <span
          key={dot.id}
          className="absolute rounded-full bg-cyan/50"
          style={{
            left: dot.left,
            top: dot.top,
            width: dot.size,
            height: dot.size,
            animation: `pulse 4.8s ease-in-out ${dot.delay} infinite`,
          }}
        />
      ))}
    </div>
  )
}
