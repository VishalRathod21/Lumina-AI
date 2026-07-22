import { Component, ErrorInfo, ReactNode } from 'react'
import { AlertCircle, RefreshCw } from 'lucide-react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  error: Error | null
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo)
  }

  private handleReload = () => {
    window.location.reload()
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center p-6 bg-[var(--bg)] font-sans text-[var(--text-primary)]">
          <div className="w-full max-w-md bento-card p-8 text-center space-y-6 bg-[var(--surface)] border border-[rgba(248,81,73,0.3)] shadow-2xl">
            <div className="w-14 h-14 rounded-xl bg-[rgba(248,81,73,0.12)] border border-[rgba(248,81,73,0.3)] flex items-center justify-center mx-auto">
              <AlertCircle className="w-7 h-7 text-[var(--error)]" />
            </div>

            <div className="space-y-2">
              <h2 className="font-sans text-xl font-bold text-[var(--text-primary)]">
                Something went wrong
              </h2>
              <p className="font-reading text-xs text-[var(--text-secondary)] leading-relaxed">
                An unexpected application error occurred. Click reload to refresh the workspace.
              </p>
            </div>

            {this.state.error?.message && (
              <div className="p-3 rounded-lg bg-[var(--surface-2)] border border-[var(--border)] font-mono text-[11px] text-[var(--error)] text-left truncate">
                {this.state.error.message}
              </div>
            )}

            <button
              onClick={this.handleReload}
              className="btn-primary w-full py-2.5 gap-2 text-xs"
            >
              <RefreshCw className="w-4 h-4 text-black" />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
