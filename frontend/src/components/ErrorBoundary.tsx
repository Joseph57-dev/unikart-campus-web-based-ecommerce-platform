import { Component, ReactNode } from "react";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  error: Error | null;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    error: null
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <main className="auth-shell">
          <section className="auth-card">
            <span className="eyebrow">Runtime error</span>
            <h1>Unikart could not render</h1>
            <div className="error-message">{this.state.error.message}</div>
          </section>
        </main>
      );
    }

    return this.props.children;
  }
}
