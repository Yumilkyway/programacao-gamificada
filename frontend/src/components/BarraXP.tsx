import type { Nivel } from '../api';

// Barra de progresso até o próximo nível (T3.4, RF07, RF18).
export function Barra({ porcentagem }: { porcentagem: number }) {
  return (
    <div className="my-2 h-3 overflow-hidden rounded-full bg-slate-200" role="progressbar" aria-valuenow={porcentagem} aria-valuemin={0} aria-valuemax={100}>
      <div className="h-full rounded-full bg-gradient-to-r from-xp to-amber-300 transition-[width] duration-700" style={{ width: `${porcentagem}%` }} />
    </div>
  );
}

export default function BarraXP({ nivel }: { nivel: Nivel }) {
  const falta = nivel.xpProximoNivel - nivel.xpTotal;
  return (
    <div className="my-3">
      <div className="flex flex-wrap justify-between gap-2">
        <strong>Nível {nivel.nivel}</strong>
        <span className="text-sm text-suave">{nivel.xpTotal} XP · faltam {falta} XP para o nível {nivel.nivel + 1}</span>
      </div>
      <Barra porcentagem={nivel.porcentagemNivel} />
    </div>
  );
}
