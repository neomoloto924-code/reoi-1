import React, { Component, ErrorInfo, ReactNode } from "react";
import { AlertCircle } from "lucide-react";

interface Props {
  children?: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <main className="min-h-screen bg-[#121212] text-[#E0E0E0] p-6 lg:p-12 font-sans flex items-center justify-center">
          <div role="alert" className="max-w-xl w-full border border-[#331111] bg-[#1a0f0f] rounded-xl p-8 flex flex-col items-center text-center space-y-6">
            <AlertCircle className="w-12 h-12 text-[#D87093]" aria-hidden="true" />
            <div>
              <h2 className="text-xl font-bold tracking-widest text-[#E0E0E0] mb-2 uppercase">Fatal System Error</h2>
              <p className="text-[#AAA] mb-6 text-sm leading-relaxed">
                VMSE-1 encountered a critical error during rendering and was unable to recover. Please refresh the interface to attempt re-initialization.
              </p>
              <div className="bg-[#111] border border-[#2A2A2A] rounded p-4 text-left overflow-auto max-h-48 text-xs font-mono text-[#D87093]">
                {this.state.error?.message || "Unknown error"}
              </div>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="bg-[#1A1A1A] hover:bg-[#222] border border-[#333] text-[#CCC] px-6 py-3 rounded text-sm transition-all shadow-sm tracking-widest uppercase cursor-pointer"
            >
              Force Reboot
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}
