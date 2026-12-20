import { Component, type ErrorInfo, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false }

  static getDerivedStateFromError(): State {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? <div className="grid h-full place-items-center text-sm text-muted">3D scene unavailable.</div>
    }
    return this.props.children
  }
}
