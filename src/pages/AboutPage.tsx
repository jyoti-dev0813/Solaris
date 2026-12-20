import { LandingNav } from '../components/layout/LandingNav'
import { Card } from '../components/ui/Card'

export function AboutPage() {
  return (
    <div className="min-h-screen bg-bg">
      <LandingNav />
      <div className="mx-auto max-w-4xl px-4 py-16">
        <h1 className="text-4xl">About SOLARIS</h1>
        <Card className="mt-8">
          <p className="text-sm leading-7 text-muted">
            SOLARIS is a portfolio-grade energy intelligence demo. Forecasts are produced by transparent statistical
            models in TypeScript. The default dataset is deterministic and synthetic, and weather values are simulated.
            Nothing in this application should be treated as operational grid advice or real-world accuracy.
          </p>
        </Card>
      </div>
    </div>
  )
}
