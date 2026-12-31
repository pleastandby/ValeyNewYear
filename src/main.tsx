import { Component, ReactNode, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

class RootErrorBoundary extends Component<
  { children: ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            textAlign: 'center',
            background: 'radial-gradient(circle at 50% 35%, #1d2452 0%, #0b1026 70%)',
            color: '#fdf7ee',
            fontFamily: '"DM Sans", system-ui, sans-serif',
          }}
        >
          <p style={{ fontSize: '1.25rem', fontFamily: 'Georgia, serif' }}>
            Something went a little fuzzy in the stars.
          </p>
          <p
            style={{
              marginTop: '0.5rem',
              fontSize: '0.85rem',
              opacity: 0.7,
              maxWidth: '28rem',
            }}
          >
            {this.state.error.message}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              marginTop: '1.25rem',
              padding: '0.65rem 1.4rem',
              borderRadius: '999px',
              border: '1px solid rgba(255,229,158,0.5)',
              background: '#fdf7ee',
              color: '#101734',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload universe
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RootErrorBoundary>
      <App />
    </RootErrorBoundary>
  </StrictMode>
);
