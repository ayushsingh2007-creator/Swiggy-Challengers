import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './styles.css';

class AppErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  render() {
    if (this.state.error) return <main style={{ padding: 32, fontFamily: 'system-ui', color: '#18181b' }}><h1>Last Night Discount</h1><p>App load error: {this.state.error.message}</p></main>;
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <AppErrorBoundary><React.StrictMode><App /></React.StrictMode></AppErrorBoundary>,
);
