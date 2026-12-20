import { useIsMobile } from '../hooks/useMediaQuery'
import { useSolarisStore } from '../store/useSolarisStore'

export function useSceneQuality() {
  const mobile = useIsMobile()
  const reducedMotion = useSolarisStore((state) => state.settings.reducedMotion)
  return {
    mobile,
    reducedMotion,
    dpr: mobile ? 1 : ([1, 1.6] as [number, number]),
    shadows: !mobile,
    panelCount: mobile ? 48 : 140,
    particleCount: mobile ? 40 : 120,
    antialias: !mobile,
  }
}
