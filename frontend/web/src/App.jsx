import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Layout
import Layout from './components/layout/Layout';

// Páginas Públicas
import Home from './components/public/Home';
import { Navigate } from 'react-router-dom';
import Projetos from './components/public/Projetos';
import Depoimentos from './components/public/Depoimentos';
import Agenda from './components/public/Agenda';
import Quiz from './components/public/Quiz';
import Presenca from './components/public/Presenca';
import Contato from './components/public/Contato';

// Páginas Administrativas
import Login from './components/admin/Login';
import Dashboard from './components/admin/Dashboard';
import EventosAdmin from './components/admin/EventosAdmin';
import ProtectedRoute from './components/admin/ProtectedRoute';
import { PrivacyProvider } from './context/PrivacyContext';
import ConsentBanner from './components/public/ConsentBanner';

import './index.css';

function App() {
  return (
    <PrivacyProvider>
      <AuthProvider>
        <BrowserRouter>
        <Routes>
          {/* Rotas com Layout (Header + Footer) */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="sobre" element={<Navigate to="/" replace />} />
            <Route path="projetos" element={<Projetos />} />
            <Route path="depoimentos" element={<Depoimentos />} />
            <Route path="agenda" element={<Agenda />} />
            <Route path="quiz" element={<Quiz />} />
            <Route path="presenca" element={<Presenca />} />
            <Route path="contato" element={<Contato />} />
            <Route path="admin" element={<ProtectedRoute />}>
              <Route index element={<Dashboard />} />
              <Route path="eventos" element={<EventosAdmin />} />
            </Route>
            <Route path="login" element={<Login />} />
          </Route>
        </Routes>
        </BrowserRouter>
        <ConsentBanner />
      </AuthProvider>
    </PrivacyProvider>
  );
}

export default App;