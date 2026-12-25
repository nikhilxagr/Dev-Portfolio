import React from "react";
import { RefreshCw, AlertTriangle, WifiOff } from "lucide-react";
import { isChunkLoadError } from "@/utils/lazyWithRetry";

class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      isOffline:
        typeof navigator !== "undefined" ? navigator.onLine === false : false,
    };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      error,
      isOffline:
        typeof navigator !== "undefined" ? navigator.onLine === false : false,
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error("[RouteErrorBoundary] Error caught:", error, errorInfo);
  }

  componentDidMount() {
    window.addEventListener("online", this.handleNetworkRestore);
    window.addEventListener("offline", this.handleNetworkDrop);
  }

  componentWillUnmount() {
    window.removeEventListener("online", this.handleNetworkRestore);
    window.removeEventListener("offline", this.handleNetworkDrop);
  }

  handleNetworkRestore = () => {
    if (this.state.hasError) {
      this.setState({ hasError: false, error: null, isOffline: false });
    }
  };

  handleNetworkDrop = () => {
    this.setState({ isOffline: true });
  };

  handleRetry = () => {
    this.setState({ hasError: false, error: null });
  };

  handleReload = () => {
    try {
      window.sessionStorage.removeItem("portfolio_chunk_reload_at");
    } catch {
      // ignore
    }
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      const chunkMismatch = isChunkLoadError(this.state.error);
      const offline = this.state.isOffline;

      return (
        <div className="flex min-h-[70vh] w-full flex-col items-center justify-center p-6 text-center">
          <div className="mx-auto max-w-md rounded-xl border border-black/[0.08] bg-white p-7 dark:border-white/[0.08] dark:bg-[#11141c]">
            <div className="mx-auto mb-4 flex h-11 w-11 items-center justify-center rounded-lg border border-black/[0.08] bg-[#f5f7fa] text-slate-700 dark:border-white/[0.08] dark:bg-[#090a0f] dark:text-[#eef0f5]">
              {offline ? (
                <WifiOff size={19} strokeWidth={1.5} />
              ) : (
                <AlertTriangle size={19} strokeWidth={1.5} />
              )}
            </div>

            <h2 className="font-serif text-2xl font-normal text-slate-900 dark:text-[#eef0f5]">
              {offline
                ? "You appear to be offline"
                : chunkMismatch
                  ? "Portfolio update ready"
                  : "Unable to display this view"}
            </h2>

            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-[#a3a9b8]">
              {offline
                ? "Reconnect to load uncached sections, or navigate back to pages already saved in cache."
                : chunkMismatch
                  ? "A newer deployment was published while this tab was open. Reload once to fetch the latest bundle."
                  : "Something went wrong rendering this view. Retry below or reload the page."}
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              {!chunkMismatch ? (
                <button
                  type="button"
                  onClick={this.handleRetry}
                  className="inline-flex h-9 items-center gap-2 rounded-lg border border-black/[0.10] bg-white px-4 text-xs font-medium text-slate-800 transition-colors hover:border-black/[0.22] dark:border-white/[0.10] dark:bg-[#090a0f] dark:text-[#eef0f5] dark:hover:border-white/[0.22]"
                >
                  Try again
                </button>
              ) : null}

              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-slate-900 px-4 text-xs font-medium text-white transition-colors hover:bg-slate-800 dark:bg-[#eef0f5] dark:text-[#090a0f] dark:hover:bg-white"
              >
                <RefreshCw size={13} strokeWidth={1.6} />
                <span>Reload page</span>
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default RouteErrorBoundary;
