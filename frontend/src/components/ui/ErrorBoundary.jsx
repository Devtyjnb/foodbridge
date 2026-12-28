import { Component } from 'react';

export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="p-10 text-center">
        <p className="text-xl font-semibold">Something went wrong.</p>
        <button onClick={() => window.location.reload()} className="mt-4 underline">Reload the page</button>
      </div>
    );
  }
}