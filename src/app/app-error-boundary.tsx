import { Component, type ErrorInfo, type ReactNode } from "react";

interface AppErrorBoundaryProps {
  readonly children: ReactNode;
}

interface AppErrorBoundaryState {
  readonly hasError: boolean;
}

export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  override state: AppErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // Errors stay local in v1; do not transmit player data or stack traces.
  }

  override render() {
    if (!this.state.hasError) return this.props.children;
    const isPersian = document.documentElement.lang === "fa";
    return (
      <section className="app-error-state" role="alert">
        <span className="eyebrow">ARAZ DUO</span>
        <h1>{isPersian ? "یک خطای غیرمنتظره رخ داد." : "Something went off the board."}</h1>
        <p>{isPersian ? "این صفحه نتوانست ادامه دهد. می‌توانی دوباره بارگذاری کنی." : "This screen could not continue. Reload the app to try again."}</p>
        <button type="button" className="ui-button ui-button--primary ui-button--md" onClick={() => window.location.reload()}>
          {isPersian ? "بارگذاری دوباره" : "Reload app"}
        </button>
      </section>
    );
  }
}
