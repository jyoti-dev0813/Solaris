import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'

export function SunAndSky() {
  const sun = useRef<Mesh>(null)

  useFrame(({ clock }) => {
    if (!sun.current) return
    const glow = 1 + Math.sin(clock.elapsedTime * 0.6) * 0.04
    sun.current.scale.setScalar(glow)
  })

  return (
    <group>
      <mesh position={[12, 7.5, -24]}>
        <sphereGeometry args={[2.4, 32, 32]} />
        <meshBasicMaterial color="#FF9B45" />
      </mesh>
      <mesh ref={sun} position={[12, 7.5, -24]}>
        <sphereGeometry args={[3.6, 32, 32]} />
        <meshBasicMaterial color="#FF9B45" transparent opacity={0.18} />
      </mesh>
      <mesh position={[0, 10, -38]}>
        <planeGeometry args={[100, 46]} />
        <meshBasicMaterial color="#2a1430" />
      </mesh>
      <mesh position={[8, 4, -36]}>
        <planeGeometry args={[40, 18]} />
        <meshBasicMaterial color="#5a2a22" transparent opacity={0.35} />
      </mesh>
    </group>
  )
}
