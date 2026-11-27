import { Link } from 'react-router-dom';
import { api } from '../api';
import BarraXP from '../components/BarraXP';
import CartaoMissao from '../components/CartaoMissao';
import { Carregando, Erro } from '../components/Estado';
import { useCarregar } from '../useCarregar';

// Dashboard de progresso (T3.4, RF07) + trilhas em ordem com as missões (T2.6, RF06, RF09).
export default function Painel() {
  const { dados, erro, carregando, recarregar } = useCarregar(() => Promise.all([api.progresso(), api.trilhas()]), []);
  if (carregando) return <Carregando />;
  if (erro || !dados) return <Erro mensagem={erro} tentar={recarregar} />;
  const [progresso, trilhas] = dados;
  const tudoFeito = progresso.totalMissoes > 0 && progresso.missoesConcluidas === progresso.totalMissoes;

  return (
    <>
      <section className="cartao">
        <h1 className="text-2xl font-bold">Olá, {progresso.nome.split(' ')[0]}! 👋</h1>
        <BarraXP nivel={progresso} />
        <div className="my-4 grid grid-cols-3 gap-3">
          <Numero valor={`${progresso.exerciciosConcluidos}/${progresso.totalExercicios}`} rotulo="exercícios" />
          <Numero valor={`${progresso.missoesConcluidas}/${progresso.totalMissoes}`} rotulo="missões" />
          <Numero valor={String(progresso.xpTotal)} rotulo="XP total" />
        </div>
        {progresso.proximaMissao ? (
          <Link className="botao" to={`/missoes/${progresso.proximaMissao.missaoID}`}>Continuar: {progresso.proximaMissao.nome} →</Link>
        ) : tudoFeito ? (
          <p className="rounded-xl bg-ok-fundo px-4 py-3 font-semibold text-ok">🏆 Parabéns! Você concluiu todas as missões.</p>
        ) : null}
      </section>

      <h2 className="mt-6 mb-3 text-xl font-bold">Trilhas</h2>
      {trilhas.map((t) => (
        <section key={t.trilhaID} className="cartao">
          <div className="mb-3 flex flex-col items-start justify-between gap-3 sm:flex-row">
            <div>
              <h3 className="text-lg font-bold">{t.nome}</h3>
              <p className="text-suave">{t.descricao}</p>
            </div>
            <Link to={`/trilhas/${t.trilhaID}`} className="botao botao-sec shrink-0">📖 Teoria</Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
            {t.missoes.map((m) => <CartaoMissao key={m.missaoID} missao={m} />)}
          </div>
        </section>
      ))}
    </>
  );
}

function Numero({ valor, rotulo }: { valor: string; rotulo: string }) {
  return (
    <div className="rounded-xl bg-fundo p-3 text-center">
      <strong className="block text-xl sm:text-2xl">{valor}</strong>
      <span className="text-xs text-suave sm:text-sm">{rotulo}</span>
    </div>
  );
}
