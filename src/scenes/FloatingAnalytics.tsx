import { Float } from '@react-three/drei'

export function FloatingAnalytics() {
  return (
    <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.35}>
      <group position={[4.8, 3.2, 1.4]}>
        <mesh>
          <boxGeometry args={[2.8, 1.6, 0.08]} />
          <meshStandardMaterial color="#101B31" transparent opacity={0.72} metalness={0.45} roughness={0.18} />
        </mesh>
        <mesh position={[0, 0.42, 0.05]}>
          <boxGeometry args={[2.2, 0.08, 0.02]} />
          <meshBasicMaterial color="#00E5FF" />
        </mesh>
        <mesh position={[-0.3, 0.05, 0.05]}>
          <boxGeometry args={[1.6, 0.06, 0.02]} />
          <meshBasicMaterial color="#A855F7" />
        </mesh>
        <mesh position={[0.2, -0.28, 0.05]}>
          <boxGeometry args={[1.9, 0.06, 0.02]} />
          <meshBasicMaterial color="#FF9B45" />
        </mesh>
      </group>
    </Float>
  )
}
