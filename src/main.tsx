import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import App from './App.tsx';
import AppBaseDashboard from './components/appbase/AppBaseDashboard.tsx';
import AiZaWorkspace from './components/aiza/AiZaWorkspace.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/appbase" element={<AppBaseDashboard />} />
        <Route path="/aiza" element={<AiZaWorkspace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
