import type { ReactNode } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './auth';
import { Carregando } from './components/Estado';
import Topo from './components/Topo';
import Cadastro from './pages/Cadastro';
import Exercicio from './pages/Exercicio';
import Login from './pages/Login';
import Missao from './pages/Missao';
import Painel from './pages/Painel';
import Perfil from './pages/Perfil';
import Trilha from './pages/Trilha';

// Layout base e navegação (T1.5, RNF06). Telas internas só abrem com login.
function Protegida({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useAuth();
  if (carregando) return <Carregando />;
  if (!usuario) return <Navigate to="/login" replace />;
  return (
    <>
      <Topo />
      <main className="mx-auto max-w-6xl p-4 sm:p-5">{children}</main>
    </>
  );
}

function SoVisitante({ children }: { children: ReactNode }) {
  const { usuario, carregando } = useAuth();
  if (carregando) return <Carregando />;
  if (usuario) return <Navigate to="/" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<SoVisitante><Login /></SoVisitante>} />
      <Route path="/cadastro" element={<SoVisitante><Cadastro /></SoVisitante>} />
      <Route path="/" element={<Protegida><Painel /></Protegida>} />
      <Route path="/trilhas/:id" element={<Protegida><Trilha /></Protegida>} />
      <Route path="/missoes/:id" element={<Protegida><Missao /></Protegida>} />
      <Route path="/exercicios/:id" element={<Protegida><Exercicio /></Protegida>} />
      <Route path="/perfil" element={<Protegida><Perfil /></Protegida>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
