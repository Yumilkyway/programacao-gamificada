import { Link } from 'react-router-dom';
import { MODO_DEMO } from '../api';
import { useAuth } from '../auth';

// Barra do topo com o nível e o XP sempre à vista (T1.5, RF07).
export default function Topo() {
  const { usuario } = useAuth();
  if (!usuario) return null;
  return (
    <>
    {MODO_DEMO && <div className="bg-amber-100 px-4 py-1 text-center text-xs text-amber-900">Modo demonstração: dados de exemplo, sem back-end. A correção é de mentira.</div>}
    <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-borda bg-white px-4 py-3 sm:px-5">
      <Link to="/" className="font-bold text-texto no-underline">🐍 <span className="hidden sm:inline">Programação Gamificada</span></Link>
      <div className="flex items-center gap-3 sm:gap-4">
        <span className="whitespace-nowrap rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-xp-texto sm:text-sm" title={`${usuario.xpTotal} XP`}>
          Nível {usuario.nivel} · {usuario.xpTotal} XP
        </span>
        <Link to="/perfil" className="font-semibold no-underline">{usuario.nome.split(' ')[0]}</Link>
      </div>
    </header>
    </>
  );
}
