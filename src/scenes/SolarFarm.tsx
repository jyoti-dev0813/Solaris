import { useLayoutEffect, useMemo, useRef } from 'react'
import { Color, InstancedMesh, MeshStandardMaterial, Object3D } from 'three'
import { useFrame } from '@react-three/fiber'

interface SolarFarmProps {
  count: number
  selectedId?: number | null
  onSelect?: (id: number) => void
  interactive?: boolean
}

export function SolarFarm({ count, selectedId = null, onSelect, interactive = false }: SolarFarmProps) {
  const mesh = useRef<InstancedMesh>(null)
  const dummy = useMemo(() => new Object3D(), [])
  const cols = Math.ceil(Math.sqrt(count * 1.4))

  useLayoutEffect(() => {
    if (!mesh.current) return
    for (let i = 0; i < count; i += 1) {
      const row = Math.floor(i / cols)
      const col = i % cols
      dummy.position.set((col - cols / 2) * 1.7, 0.55, (row - count / cols / 2) * 2.3)
      dummy.rotation.set(-0.55, 0.08, 0)
      dummy.scale.set(1.45, 0.06, 0.95)
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
      mesh.current.setColorAt(i, new Color(i === selectedId ? '#00E5FF' : '#123056'))
    }
    mesh.current.instanceMatrix.needsUpdate = true
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true
  }, [cols, count, dummy, selectedId])

  useFrame(({ clock }) => {
    if (!mesh.current) return
    const pulse = 0.08 + Math.sin(clock.elapsedTime * 0.7) * 0.03
    const material = mesh.current.material
    if (material instanceof MeshStandardMaterial) {
      material.emissiveIntensity = pulse
    }
  })

  return (
    <instancedMesh
      ref={mesh}
      args={[undefined, undefined, count]}
      castShadow
      receiveShadow
      onClick={(event) => {
        if (!interactive || event.instanceId === undefined) return
        event.stopPropagation()
        onSelect?.(event.instanceId)
      }}
    >
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        color="#1b4f86"
        metalness={0.62}
        roughness={0.24}
        emissive="#00E5FF"
        emissiveIntensity={0.12}
      />
    </instancedMesh>
  )
}
