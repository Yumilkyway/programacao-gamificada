import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api, type ResultadoSubmissao } from '../api';
import { useAuth } from '../auth';
import Editor from '../components/Editor';
import { Carregando, Erro } from '../components/Estado';
import { Dificuldade, Xp } from '../components/Etiquetas';
import Recompensa from '../components/Recompensa';
import ResultadoEnvio, { Bloco } from '../components/ResultadoEnvio';
import Texto from '../components/Texto';
import { useCarregar } from '../useCarregar';

// Tela do exercício: enunciado, editor de código, envio e resultado (T2.3, RF03).
export default function Exercicio() {
  const id = Number(useParams().id);
  const { atualizar } = useAuth();
  const { dados, erro, carregando, recarregar } = useCarregar(async () => {
    const exercicio = await api.exercicio(id);
    const [missao, historico] = await Promise.all([api.missao(exercicio.missaoID), api.historico(id)]);
    return { exercicio, missao, historico };
  }, [id]);

  const chaveRascunho = `rascunho-${id}`;
  const [codigo, setCodigo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [resultado, setResultado] = useState<ResultadoSubmissao | null>(null);
  const [erroEnvio, setErroEnvio] = useState('');
  const [comemorar, setComemorar] = useState(false);

  // Ao abrir um exercício: recupera o rascunho salvo ou a última tentativa.
  useEffect(() => {
    setResultado(null);
    setErroEnvio('');
    setComemorar(false);
    if (dados) setCodigo(localStorage.getItem(chaveRascunho) ?? dados.historico[0]?.codigo ?? '');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dados]);

  function mudarCodigo(v: string) {
    setCodigo(v);
    localStorage.setItem(chaveRascunho, v);
  }

  async function enviar() {
    if (!codigo.trim() || enviando) return;
    setEnviando(true);
    setErroEnvio('');
    setResultado(null);
    try {
      const r = await api.enviar(id, codigo);
      setResultado(r);
      if (r.xpGanho > 0) {
        setComemorar(true);
        await atualizar(); // atualiza o XP do topo
      }
    } catch (e) {
      setErroEnvio((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  if (carregando) return <Carregando />;
  if (erro || !dados)
    return (
      <>
        <Link to="/" className="no-underline">← Voltar</Link>
        <Erro mensagem={erro} tentar={recarregar} />
      </>
    );
  const { exercicio, missao } = dados;

  // Próximo exercício da missão ainda não feito.
  const ordemAtual = missao.exercicios.find((x) => x.exercicioID === id)?.ordem ?? 0;
  const pendentes = missao.exercicios.filter((e) => e.exercicioID !== id && !e.concluido);
  const proximo = pendentes.find((e) => e.ordem > ordemAtual) ?? pendentes[0];
  const acertou = resultado?.resultado === 'aceito';

  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-3">
        <Link to={`/missoes/${missao.missaoID}`} className="no-underline">← {missao.nome}</Link>
        <Link to={`/trilhas/${missao.trilhaID}`} className="text-sm no-underline">📖 Rever teoria</Link>
      </div>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_1.2fr]">
        <section className="cartao">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="mr-auto text-2xl font-bold">{exercicio.concluido || acertou ? '✅ ' : ''}{exercicio.titulo}</h1>
            <Dificuldade valor={exercicio.dificuldade} />
            <Xp valor={exercicio.xpRecompensa} />
          </div>
          <Texto texto={exercicio.enunciado} />
          {exercicio.exemplos.length > 0 && (
            <>
              <h3 className="mt-4 mb-1 font-bold">Exemplos</h3>
              {exercicio.exemplos.map((ex, i) => (
                <div key={i} className="mb-2 grid grid-cols-2 gap-2">
                  <Bloco rotulo="Entrada" texto={ex.entrada || '(nenhuma)'} />
                  <Bloco rotulo="Saída esperada" texto={ex.saidaEsperada} />
                </div>
              ))}
            </>
          )}
        </section>

        <section className="cartao">
          <Editor valor={codigo} aoMudar={mudarCodigo} aoEnviar={enviar} />
          <div className="mt-3 flex items-center justify-between gap-3">
            <small className="hidden text-suave sm:inline">Ctrl + Enter também envia</small>
            <button className="botao ml-auto whitespace-nowrap" onClick={enviar} disabled={enviando || !codigo.trim()}>
              {enviando ? 'Corrigindo...' : '▶ Enviar código'}
            </button>
          </div>
          {erroEnvio && <Erro mensagem={erroEnvio} />}
          {resultado && (
            <ResultadoEnvio
              resultado={resultado}
              acao={
                proximo ? (
                  <Link className="botao" to={`/exercicios/${proximo.exercicioID}`}>Próximo exercício →</Link>
                ) : (
                  <Link className="botao" to="/">Voltar ao painel →</Link>
                )
              }
            />
          )}
        </section>
      </div>

      {comemorar && resultado && <Recompensa resultado={resultado} fechar={() => setComemorar(false)} />}
    </>
  );
}
