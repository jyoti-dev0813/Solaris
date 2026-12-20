import { useFrame, useThree } from '@react-three/fiber'
import { useSolarisStore } from '../store/useSolarisStore'

export function CameraRig() {
  const reducedMotion = useSolarisStore((state) => state.settings.reducedMotion)
  const { camera, pointer } = useThree()

  useFrame(() => {
    if (reducedMotion) return
    camera.position.x += (pointer.x * 1.6 - camera.position.x) * 0.04
    camera.position.y += (5.4 + pointer.y * 0.6 - camera.position.y) * 0.04
    camera.lookAt(0, 1.6, -5)
  })

  return null
}
