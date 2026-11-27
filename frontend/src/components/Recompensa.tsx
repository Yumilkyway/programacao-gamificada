import { Link } from 'react-router-dom';
import type { ResultadoSubmissao } from '../api';
import { Barra } from './BarraXP';

// Feedback visual ao ganhar XP, subir de nível ou desbloquear missão (T3.5, RF04, RF08).
export default function Recompensa({ resultado, fechar }: { resultado: ResultadoSubmissao; fechar: () => void }) {
  return (
    <div className="fixed inset-0 z-20 grid place-items-center bg-black/50 p-4" onClick={fechar}>
      <div
        className="flex w-full max-w-sm animate-surgir flex-col gap-3 rounded-2xl bg-white p-8 text-center"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Recompensa"
      >
        <div className="animate-pulo text-5xl font-extrabold text-xp">+{resultado.xpGanho} XP</div>
        {resultado.subiuDeNivel && <h2 className="text-xl font-bold">⭐ Você subiu para o nível {resultado.nivel}!</h2>}
        <Barra porcentagem={resultado.porcentagemNivel} />
        <p className="text-suave">{resultado.xpTotal} XP · nível {resultado.nivel}</p>
        {resultado.missoesDesbloqueadas.length > 0 && (
          <div className="flex flex-col gap-2 rounded-xl bg-primaria-clara p-3">
            <p className="font-semibold">🔓 Nova missão liberada!</p>
            {resultado.missoesDesbloqueadas.map((m) => (
              <Link key={m.missaoID} className="botao" to={`/missoes/${m.missaoID}`}>{m.nome} →</Link>
            ))}
          </div>
        )}
        <button className="botao botao-sec" onClick={fechar}>Continuar</button>
      </div>
    </div>
  );
}
