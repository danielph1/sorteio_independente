import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

class RenderGuard extends React.Component<React.PropsWithChildren, { hasError: boolean }> {
  constructor(props: React.PropsWithChildren) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  render() {
    if (this.state.hasError) return <main style={{ margin: '12vh auto', maxWidth: 480, padding: 24, fontFamily: 'Arial, sans-serif', color: '#40313b' }}>
      <h1>Cadastro temporariamente indisponível</h1>
      <p>O formulário não pôde ser carregado. Atualize a página ou entre em contato com a organização.</p>
    </main>;
    return this.props.children;
  }
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode><RenderGuard><App /></RenderGuard></React.StrictMode>
);
