export function Mountains() {
  const peaks = [
    { position: [-16, 3.4, -20] as const, scale: [12, 13, 8] as const, color: '#4a3870' },
    { position: [-6, 4.6, -22] as const, scale: [16, 18, 10] as const, color: '#433468' },
    { position: [6, 4.0, -21] as const, scale: [14, 16, 9] as const, color: '#4d3b74' },
    { position: [16, 3.0, -19] as const, scale: [11, 12, 8] as const, color: '#46366c' },
    { position: [0, 1.8, -17] as const, scale: [22, 8, 8] as const, color: '#3a2d5c' },
  ]

  return (
    <group>
      {peaks.map((peak) => (
        <mesh key={peak.position.join('-')} position={peak.position} scale={peak.scale} receiveShadow>
          <coneGeometry args={[1, 1.4, 5]} />
          <meshStandardMaterial color={peak.color} roughness={0.95} metalness={0.05} />
        </mesh>
      ))}
    </group>
  )
}
