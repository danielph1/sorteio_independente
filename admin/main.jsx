import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import Admin from './src/pages/Admin.jsx';
import { SiteProvider } from './src/lib/site.jsx';
import { Toaster } from './src/components/Toast.jsx';
import './src/styles.css';
import './src/redesign.css';
class AdminGuard extends React.Component {
  constructor(props){super(props);this.state={failed:false};}
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?<main style={{maxWidth:570,margin:'12vh auto',padding:24}}><h1>Não foi possível carregar o painel</h1><p>Atualize a página. Se persistir, confira VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.</p></main>:this.props.children;}
}
createRoot(document.getElementById('root')).render(<React.StrictMode><AdminGuard><BrowserRouter><SiteProvider><Admin/></SiteProvider><Toaster/></BrowserRouter></AdminGuard></React.StrictMode>);
