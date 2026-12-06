import { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 flex items-center justify-center px-4">
          <div className="max-w-2xl w-full text-center">
            <div className="mb-8">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 rounded-full mb-6">
                <AlertTriangle className="w-10 h-10 text-red-600" />
              </div>

              <h1 className="text-4xl font-bold text-gray-800 mb-4">
                Oops! Something went wrong
              </h1>

              <p className="text-lg text-gray-600 mb-2">
                We encountered an unexpected error while processing your request.
              </p>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <div className="mt-6 p-4 bg-white rounded-lg border border-red-200 text-left">
                  <p className="text-sm font-mono text-red-600 break-words">
                    {this.state.error.toString()}
                  </p>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                <RefreshCw className="w-5 h-5" />
                Reload Page
              </button>

              <Link
                to="/"
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-medium border border-blue-200"
              >
                <Home className="w-5 h-5" />
                Go to Homepage
              </Link>
            </div>

            <div className="mt-12 p-6 bg-white rounded-lg shadow-sm border border-red-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                Need Help?
              </h3>
              <p className="text-gray-600 mb-4">
                If this problem persists, please contact our support team with details about what you were trying to do.
              </p>
              <div className="text-sm text-gray-500">
                Error ID: {Date.now().toString(36).toUpperCase()}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
