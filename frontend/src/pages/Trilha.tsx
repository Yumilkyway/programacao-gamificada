import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import CartaoMissao from '../components/CartaoMissao';
import { Carregando, Erro } from '../components/Estado';
import Texto from '../components/Texto';
import { useCarregar } from '../useCarregar';

// Conteúdo teórico da trilha (T2.5, RF13) e suas missões (T2.6, RF06).
// A teoria também aparece automaticamente na missão e no exercício (componente TeoriaTrilha).
export default function Trilha() {
  const id = Number(useParams().id);
  const { dados: trilha, erro, carregando, recarregar } = useCarregar(() => api.trilha(id), [id]);
  if (carregando) return <Carregando />;
  if (erro || !trilha) return <Erro mensagem={erro} tentar={recarregar} />;

  return (
    <>
      <Link to="/" className="mb-2 inline-block no-underline">← Voltar ao painel</Link>
      <h1 className="text-2xl font-bold">{trilha.nome}</h1>
      <p className="mb-4 text-suave">{trilha.descricao}</p>

      {trilha.teorias.map((t) => (
        <section key={t.conteudoTeoricoID} className="cartao">
          <h3 className="text-lg font-bold">📖 {t.titulo}</h3>
          <Texto texto={t.texto} />
        </section>
      ))}

      <h2 className="mt-6 mb-3 text-xl font-bold">Missões</h2>
      <div className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
        {trilha.missoes.map((m) => <CartaoMissao key={m.missaoID} missao={m} />)}
      </div>
    </>
  );
}
