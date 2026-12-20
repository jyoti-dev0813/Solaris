import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Mountains } from './Mountains'
import { SolarFarm } from './SolarFarm'
import { SunAndSky } from './SunAndSky'
import { useSceneQuality } from './useSceneQuality'

export default function SolarExplorerScene({
  selectedId,
  onSelect,
}: {
  selectedId: number | null
  onSelect: (id: number) => void
}) {
  const quality = useSceneQuality()

  return (
    <Canvas camera={{ position: [8, 6, 12], fov: 45 }} dpr={quality.dpr} shadows={quality.shadows}>
      <color attach="background" args={['#140c1c']} />
      <fog attach="fog" args={['#1c1228', 16, 42]} />
      <ambientLight intensity={0.38} color="#A855F7" />
      <directionalLight position={[10, 12, 4]} intensity={1.6} color="#FF9B45" castShadow={quality.shadows} />
      <SunAndSky />
      <Mountains />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#0b1220" />
      </mesh>
      <SolarFarm count={quality.panelCount} selectedId={selectedId} onSelect={onSelect} interactive />
      <OrbitControls enablePan maxPolarAngle={Math.PI / 2.1} minDistance={6} maxDistance={22} />
    </Canvas>
  )
}
