import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertCircle, RefreshCw, Home, ShieldAlert } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
    errorInfo: null
  };

  public static getDerivedStateFromError(error: Error): State {
    // Check if error is from a browser extension (e.g., MetaMask, injected scripts)
    const msg = (error.message || '').toLowerCase();
    const stack = (error.stack || '').toLowerCase();
    const isExtensionError = 
      msg.includes('metamask') || 
      msg.includes('failed to connect') || 
      msg.includes('ethereum') ||
      stack.includes('chrome-extension') ||
      stack.includes('inpage.js');

    if (isExtensionError) {
      console.warn('ErrorBoundary suppressed browser extension error:', error.message);
      return { hasError: false, error: null, errorInfo: null };
    }

    return { hasError: true, error, errorInfo: null };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const msg = (error.message || '').toLowerCase();
    if (msg.includes('metamask') || msg.includes('failed to connect') || msg.includes('ethereum')) {
      console.warn('Component caught MetaMask/Web3 extension error (handled):', error);
      this.setState({ hasError: false, error: null, errorInfo: null });
      return;
    }

    console.error('Uncaught error in component tree:', error, errorInfo);
    this.setState({ errorInfo });
  }

  private handleReload = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
    window.location.reload();
  };

  private handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-slate-900 border border-red-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-8 h-8" />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight text-white">System Diagnostics Recovery</h2>
              <p className="text-xs font-mono text-slate-400 mt-1">
                An isolated interface fault occurred. Background state preserved.
              </p>
            </div>

            <div className="p-3 bg-black/40 border border-slate-800 rounded-xl text-left font-mono text-[11px] text-red-300 overflow-x-auto max-h-32">
              {this.state.error?.message || 'Unknown runtime exception'}
            </div>

            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={this.handleReset}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold font-mono transition-colors flex items-center gap-2"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry</span>
              </button>

              <button
                onClick={this.handleReload}
                className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-cyan-600 hover:from-indigo-500 hover:to-cyan-500 text-white text-xs font-bold font-mono transition-all shadow-md shadow-indigo-500/20 flex items-center gap-2"
              >
                <Home className="w-3.5 h-3.5" />
                <span>Reload App</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
