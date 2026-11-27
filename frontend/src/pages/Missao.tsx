import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { Barra } from '../components/BarraXP';
import { Carregando, Erro } from '../components/Estado';
import { Dificuldade, Xp } from '../components/Etiquetas';
import TeoriaTrilha from '../components/TeoriaTrilha';
import { useCarregar } from '../useCarregar';

// Missão com seus exercícios e quanto falta para liberar a próxima (T2.6, RF06, RF09).
// Se a missão estiver bloqueada, o back devolve 403 e a mensagem aparece aqui.
export default function Missao() {
  const id = Number(useParams().id);
  const { dados: missao, erro, carregando, recarregar } = useCarregar(async () => {
    const missao = await api.missao(id);
    const trilha = await api.trilha(missao.trilhaID);
    return { ...missao, teorias: trilha.teorias };
  }, [id]);
  if (carregando) return <Carregando />;
  if (erro || !missao)
    return (
      <>
        <Link to="/" className="no-underline">← Voltar</Link>
        <Erro mensagem={erro} tentar={recarregar} />
      </>
    );

  const pct = missao.totalExercicios ? Math.round((missao.exerciciosConcluidos / missao.totalExercicios) * 100) : 0;

  return (
    <>
      <Link to="/" className="mb-2 inline-block no-underline">← Voltar ao painel</Link>
      <h1 className="text-2xl font-bold">{missao.status === 'concluida' ? '✅ ' : ''}{missao.nome}</h1>
      <p className="text-suave">
        {missao.exerciciosConcluidos} de {missao.totalExercicios} exercícios feitos. Para concluir a missão e liberar a
        próxima, faça pelo menos {missao.aproveitamentoMin}% dos exercícios.
      </p>
      <Barra porcentagem={pct} />

      <div className="mt-4"><TeoriaTrilha teorias={missao.teorias} /></div>

      <h2 className="mt-2 text-xl font-bold">Exercícios</h2>

      <div className="mt-4 flex flex-col gap-2">
        {missao.exercicios.map((e) => (
          <Link
            key={e.exercicioID}
            to={`/exercicios/${e.exercicioID}`}
            className={`flex items-center gap-3 rounded-xl border border-borda px-4 py-3.5 text-texto no-underline hover:border-primaria ${e.concluido ? 'bg-ok-fundo' : 'bg-white'}`}
          >
            <span className="text-xl">{e.concluido ? '✅' : '📝'}</span>
            <strong className="flex-1">{e.titulo}</strong>
            <Dificuldade valor={e.dificuldade} />
            <Xp valor={e.xpRecompensa} />
          </Link>
        ))}
      </div>
    </>
  );
}
