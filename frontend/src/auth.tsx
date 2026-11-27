import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, lerToken, quandoSessaoExpirar, salvarToken, type Usuario } from './api';

interface ContextoAuth {
  usuario: Usuario | null;
  carregando: boolean;
  entrar: (token: string, usuario: Usuario) => void;
  sair: () => void;
  atualizar: () => Promise<void>;
}

const Contexto = createContext<ContextoAuth | null>(null);

// Guarda quem está logado e deixa disponível para todas as telas.
export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(!!lerToken());

  function sair() {
    salvarToken(null);
    setUsuario(null);
  }

  async function atualizar() {
    try {
      setUsuario(await api.eu());
    } catch {
      sair();
    }
  }

  useEffect(() => {
    quandoSessaoExpirar(sair);
    // Se já tinha token salvo, busca os dados da pessoa.
    if (lerToken()) atualizar().finally(() => setCarregando(false));
  }, []);

  function entrar(token: string, u: Usuario) {
    salvarToken(token);
    setUsuario(u);
  }

  return (
    <Contexto.Provider value={{ usuario, carregando, entrar, sair, atualizar }}>
      {children}
    </Contexto.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(Contexto);
  if (!ctx) throw new Error('useAuth precisa estar dentro do AuthProvider');
  return ctx;
}
