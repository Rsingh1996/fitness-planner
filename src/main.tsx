import React from 'react'; import { createRoot } from 'react-dom/client'; import {HashRouter } from 'react-router-dom'; import App from './AppV3'; import AppErrorBoundary from './components/AppErrorBoundary'; import './styles.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><AppErrorBoundary><HashRouter><App/></HashRouter></AppErrorBoundary></React.StrictMode>);
