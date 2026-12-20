import { useMemo, useRef } from 'react'
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Vector3 } from 'three'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'

function Tower({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh position={[0, 3.2, 0]} castShadow>
        <boxGeometry args={[0.18, 6.4, 0.18]} />
        <meshStandardMaterial color="#8b93a7" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position={[0, 5.6, 0]}>
        <boxGeometry args={[2.4, 0.12, 0.12]} />
        <meshStandardMaterial color="#9aa3b8" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[0, 4.6, 0]}>
        <boxGeometry args={[1.8, 0.1, 0.1]} />
        <meshStandardMaterial color="#9aa3b8" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[-0.7, 1.6, 0]} rotation={[0, 0, 0.18]}>
        <boxGeometry args={[0.1, 3.4, 0.1]} />
        <meshStandardMaterial color="#7d869a" />
      </mesh>
      <mesh position={[0.7, 1.6, 0]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.1, 3.4, 0.1]} />
        <meshStandardMaterial color="#7d869a" />
      </mesh>
    </group>
  )
}

export function Transmission({ particleCount }: { particleCount: number }) {
  const towers: Array<[number, number, number]> = [
    [-10, 0, -6],
    [-4, 0, -10],
    [3, 0, -8],
    [10, 0, -12],
  ]

  const curve = useMemo(
    () =>
      new CatmullRomCurve3([
        new Vector3(-10, 5.6, -6),
        new Vector3(-4, 5.1, -10),
        new Vector3(3, 5.3, -8),
        new Vector3(10, 5.6, -12),
      ]),
    [],
  )

  const linePoints = useMemo(() => curve.getPoints(48), [curve])
  const particles = useRef(
    Array.from({ length: particleCount }, (_, index) => ({
      t: index / particleCount,
      speed: 0.08 + (index % 5) * 0.01,
    })),
  )
  const geometry = useMemo(() => {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new BufferAttribute(new Float32Array(particleCount * 3), 3))
    return geo
  }, [particleCount])

  useFrame((_, delta) => {
    const attr = geometry.getAttribute('position') as BufferAttribute
    particles.current.forEach((particle, index) => {
      particle.t = (particle.t + particle.speed * delta) % 1
      const point = curve.getPoint(particle.t)
      attr.setXYZ(index, point.x, point.y, point.z)
    })
    attr.needsUpdate = true
  })

  return (
    <group>
      {towers.map((position) => (
        <Tower key={position.join('-')} position={position} />
      ))}
      <Line points={linePoints} color="#00E5FF" lineWidth={1.5} transparent opacity={0.8} />
      <points geometry={geometry}>
        <pointsMaterial color="#A855F7" size={0.16} transparent opacity={0.95} />
      </points>
    </group>
  )
}
