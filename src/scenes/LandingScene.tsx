import { Canvas } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import { CameraRig } from './CameraRig'
import { FloatingAnalytics } from './FloatingAnalytics'
import { Mountains } from './Mountains'
import { SolarFarm } from './SolarFarm'
import { SunAndSky } from './SunAndSky'
import { Transmission } from './Transmission'
import { useSceneQuality } from './useSceneQuality'

export default function LandingScene() {
  const quality = useSceneQuality()

  return (
    <Canvas
      camera={{ position: [0, 5.4, 16], fov: 42 }}
      dpr={quality.dpr}
      shadows={quality.shadows}
      gl={{ antialias: quality.antialias, alpha: true }}
    >
      <color attach="background" args={['#140c1c']} />
      <fog attach="fog" args={['#1c1228', 22, 58]} />
      <ambientLight intensity={0.38} color="#A855F7" />
      <directionalLight
        position={[12, 10, -8]}
        intensity={1.8}
        color="#FF9B45"
        castShadow={quality.shadows}
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-6, 4, 4]} intensity={0.7} color="#00E5FF" />
      <SunAndSky />
      <Mountains />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#121a2c" roughness={0.88} metalness={0.08} />
      </mesh>
      <SolarFarm count={quality.panelCount} />
      <Transmission particleCount={quality.particleCount} />
      <FloatingAnalytics />
      {quality.shadows ? <ContactShadows opacity={0.28} scale={30} blur={2.2} far={12} frames={1} /> : null}
      <CameraRig />
    </Canvas>
  )
}
