import type { TrilhaDetalhe } from '../api';
import Texto from './Texto';

// Teoria da trilha mostrada junto com a atividade (T2.5, RF13): a pessoa sempre vê o conceito
// antes (ou ao lado) do exercício, sem precisar procurar outro botão. Dá para recolher.
export default function TeoriaTrilha({ teorias }: { teorias: TrilhaDetalhe['teorias'] }) {
  if (teorias.length === 0) return null;
  return (
    <details open className="cartao group border-primaria/30 bg-primaria-clara">
      <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
        <span>📖 Teoria: leia antes de resolver</span>
        <span className="text-sm font-normal text-primaria group-open:hidden">mostrar</span>
        <span className="hidden text-sm font-normal text-primaria group-open:inline">recolher</span>
      </summary>
      {teorias.map((t) => (
        <div key={t.conteudoTeoricoID} className="mt-3 border-t border-primaria/15 pt-3">
          <h3 className="font-bold">{t.titulo}</h3>
          <Texto texto={t.texto} />
        </div>
      ))}
    </details>
  );
}
