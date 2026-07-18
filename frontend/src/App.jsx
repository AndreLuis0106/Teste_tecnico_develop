import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/useAuth';
import { LoginPage } from './pages/LoginPage';
import { HomePage } from './pages/HomePage';

import { PedidoPage } from './pages/PedidoPage';

import { MainLayout } from './components/MainLayout';
import { HistoricoPedidosPage } from './pages/HistoricoPedidosPage';
import { HistoricoTitulosPage } from './pages/HistoricoTitulosPage';

function ProtectedRoute({ children }) {
  const { signed, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-900"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div></div>;
  }

  if (!signed) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function AppRoutes() {
  const { signed, loading } = useAuth();

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center bg-slate-900"><div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div></div>;
  }

  return (
    <Routes>
      <Route path="/login" element={signed ? <Navigate to="/" replace /> : <LoginPage />} />
      <Route 
        path="/*" 
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        } 
      >
        <Route index element={<HomePage />} />
        <Route path="pedido" element={<PedidoPage />} />
        <Route path="pedido/:id" element={<PedidoPage />} />
        <Route path="historico" element={<HistoricoPedidosPage />} />
        <Route path="historico-titulos" element={<HistoricoTitulosPage />} />
      </Route>
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
