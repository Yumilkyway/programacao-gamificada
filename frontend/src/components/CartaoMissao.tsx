import { Link } from 'react-router-dom';
import type { InfoMissao } from '../api';

const ICONE = { bloqueada: '🔒', disponivel: '▶️', concluida: '✅' };
const TEXTO = { bloqueada: 'Bloqueada', disponivel: 'Disponível', concluida: 'Concluída' };
const ESTILO = {
  bloqueada: 'cursor-not-allowed bg-slate-100 opacity-60',
  disponivel: 'border-primaria bg-white ring-2 ring-primaria/15 hover:bg-primaria-clara',
  concluida: 'border-green-200 bg-ok-fundo',
};

// Uma missão da trilha. Missões bloqueadas mostram o pré-requisito e não abrem (T2.6, RF06, RF09).
export default function CartaoMissao({ missao }: { missao: InfoMissao }) {
  const classe = `flex items-center gap-3 rounded-xl border border-borda p-3.5 text-texto no-underline ${ESTILO[missao.status]}`;
  const conteudo = (
    <>
      <span className="text-2xl">{ICONE[missao.status]}</span>
      <div className="flex flex-col">
        <strong>{missao.nome}</strong>
        <small className="text-suave">
          {missao.status === 'bloqueada'
            ? `Conclua antes: ${missao.preRequisitos.map((p) => p.nome).join(', ')}`
            : `${missao.exerciciosConcluidos} de ${missao.totalExercicios} exercícios · ${TEXTO[missao.status]}`}
        </small>
      </div>
    </>
  );
  if (missao.status === 'bloqueada') return <div className={classe}>{conteudo}</div>;
  return <Link to={`/missoes/${missao.missaoID}`} className={classe}>{conteudo}</Link>;
}
