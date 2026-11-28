import { Component, type ErrorInfo, type ReactNode } from 'react';
import Button from './Button';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
  };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center text-center">
          <h1 className="text-3xl font-bold text-red-600">
            Щось пішло не так
          </h1>

          <p className="mt-3 text-gray-600 dark:text-gray-300">
            Виникла помилка під час відображення сторінки.
          </p>

          <Button className="mt-6" onClick={() => window.location.reload()}>
            Перезавантажити сторінку
          </Button>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;