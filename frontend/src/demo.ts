// MODO DEMONSTRAÇÃO: imita a API sem precisar do back-end, para ver o layout.
// Liga com  npm run demo  (usa VITE_MODO_DEMO=true). O conteúdo vem do seed (database/seeds/conteudo.json).
// O progresso fica salvo só no navegador. A "correção" é uma imitação (não roda Python de verdade):
// - sem print: mostra nada na tela (erro);
// - print só com texto fixo, como print("Olá, mundo!"): compara esse texto com a saída esperada;
// - print com variáveis ou contas: considera certo, porque não dá para calcular sem rodar o Python.
// Serve só para mostrar as telas, inclusive o caso de resposta errada.
import conteudo from './demo-conteudo.json';
import type { api as ApiReal, InfoMissao, Nivel, StatusMissao } from './api';
import { ErroApi } from './api';

type Api = typeof ApiReal;
const XP_POR_DIFICULDADE: Record<string, number> = { facil: 20, medio: 35, dificil: 50 };

// Monta trilhas, missões e exercícios com IDs, como o seed faz no banco.
let idMissao = 0, idExercicio = 0, idTeoria = 0;
const chaveParaId = new Map<string, number>();
const trilhas = conteudo.trilhas.map((t, i) => ({
  trilhaID: i + 1, nome: t.nome, descricao: t.descricao, ordem: i + 1,
  teorias: t.teorias.map((te, j) => ({ conteudoTeoricoID: ++idTeoria, titulo: te.titulo, texto: te.texto, ordem: j + 1 })),
  missoes: t.missoes.map((m, j) => {
    const missaoID = ++idMissao;
    chaveParaId.set(m.chave, missaoID);
    return {
      missaoID, trilhaID: i + 1, nome: m.nome, ordem: j + 1, aproveitamentoMin: 70, preRequisitos: m.preRequisitos,
      exercicios: m.exercicios.map((e, k) => ({
        exercicioID: ++idExercicio, missaoID, titulo: e.titulo, enunciado: e.enunciado, dificuldade: e.dificuldade,
        xpRecompensa: XP_POR_DIFICULDADE[e.dificuldade] ?? 20, ordem: k + 1, casosTeste: e.casosTeste,
      })),
    };
  }),
}));
const missoes = trilhas.flatMap((t) => t.missoes);
const exercicios = missoes.flatMap((m) => m.exercicios);

// Estado salvo no navegador.
interface Estado { nome: string; email: string; xpTotal: number; feitos: number[]; envios: Record<number, string[]> }
const CHAVE = 'demo-estado';
const ler = (): Estado => JSON.parse(localStorage.getItem(CHAVE) ?? 'null') ?? { nome: 'Estudante', email: 'demo@exemplo.com', xpTotal: 0, feitos: [], envios: {} };
const gravar = (e: Estado) => localStorage.setItem(CHAVE, JSON.stringify(e));
const esperar = <T,>(v: T, ms = 250) => new Promise<T>((r) => setTimeout(() => r(v), ms));

// Mesma curva de nível do back (nivel.ts): base 50, expoente 1.5.
const xpParaNivel = (n: number) => (n <= 1 ? 0 : Math.round(50 * Math.pow(n - 1, 1.5)));
function nivel(xpTotal: number): Nivel {
  let n = 1;
  while (xpTotal >= xpParaNivel(n + 1)) n++;
  const ini = xpParaNivel(n), prox = xpParaNivel(n + 1);
  return { xpTotal, nivel: n, xpInicioNivel: ini, xpProximoNivel: prox, porcentagemNivel: Math.floor(((xpTotal - ini) / (prox - ini)) * 100) };
}

function status(feitos: number[]): Map<number, InfoMissao> {
  const concluida = new Map(missoes.map((m) => {
    const qtd = m.exercicios.filter((e) => feitos.includes(e.exercicioID)).length;
    return [m.missaoID, (qtd / m.exercicios.length) * 100 >= m.aproveitamentoMin];
  }));
  return new Map(missoes.map((m) => {
    const pre = m.preRequisitos.map((c) => missoes.find((x) => x.missaoID === chaveParaId.get(c))!).map((x) => ({ missaoID: x.missaoID, nome: x.nome }));
    const st: StatusMissao = !pre.every((p) => concluida.get(p.missaoID)) ? 'bloqueada' : concluida.get(m.missaoID) ? 'concluida' : 'disponivel';
    return [m.missaoID, {
      missaoID: m.missaoID, nome: m.nome, trilhaID: m.trilhaID, ordem: m.ordem, status: st,
      exerciciosConcluidos: m.exercicios.filter((e) => feitos.includes(e.exercicioID)).length,
      totalExercicios: m.exercicios.length, preRequisitos: pre,
    }];
  }));
}

function liberada(missaoID: number) {
  const info = status(ler().feitos).get(missaoID);
  if (!info) throw new ErroApi(404, 'Missão não encontrada.');
  if (info.status === 'bloqueada') throw new ErroApi(403, `Missão bloqueada. Conclua antes: ${info.preRequisitos.map((p) => `"${p.nome}"`).join(', ')}.`);
  return info;
}

function usuario() {
  const e = ler();
  return { usuarioID: 1, nome: e.nome, email: e.email, ...nivel(e.xpTotal) };
}

function acharExercicio(id: number) {
  const ex = exercicios.find((e) => e.exercicioID === id);
  if (!ex) throw new ErroApi(404, 'Exercício não encontrado.');
  return ex;
}

function simularSaida(codigo: string, esperada: string) {
  const prints = [...codigo.matchAll(/print\s*\(([^)]*)\)/g)].map((m) => m[1].trim());
  if (prints.length === 0) return '';
  const linhas = prints.map((arg) => arg.match(/^(["'])(.*)\1$/)?.[2]);
  if (linhas.some((l) => l === undefined)) return esperada; // usa variáveis: não dá para simular
  return linhas.join('\n');
}

export const apiDemo: Api = {
  cadastro: async (d) => { gravar({ nome: d.nome, email: d.email, xpTotal: 0, feitos: [], envios: {} }); return esperar({ token: 'demo', usuario: usuario() }); },
  login: async () => esperar({ token: 'demo', usuario: usuario() }),
  eu: async () => esperar(usuario(), 50),
  apagarConta: async () => { localStorage.removeItem(CHAVE); return esperar({ mensagem: 'Sua conta e seus dados foram apagados.' }); },
  trilhas: async () => {
    const st = status(ler().feitos);
    return esperar(trilhas.map((t) => ({ trilhaID: t.trilhaID, nome: t.nome, descricao: t.descricao, ordem: t.ordem, missoes: t.missoes.map((m) => st.get(m.missaoID)!) })));
  },
  trilha: async (id) => {
    const t = trilhas.find((x) => x.trilhaID === id);
    if (!t) throw new ErroApi(404, 'Trilha não encontrada.');
    const st = status(ler().feitos);
    return esperar({ trilhaID: t.trilhaID, nome: t.nome, descricao: t.descricao, teorias: t.teorias, missoes: t.missoes.map((m) => st.get(m.missaoID)!) });
  },
  missao: async (id) => {
    const info = liberada(id);
    const m = missoes.find((x) => x.missaoID === id)!;
    const feitos = ler().feitos;
    return esperar({
      ...info, aproveitamentoMin: m.aproveitamentoMin,
      exercicios: m.exercicios.map(({ exercicioID, titulo, dificuldade, xpRecompensa, ordem }) => ({ exercicioID, titulo, dificuldade, xpRecompensa, ordem, concluido: feitos.includes(exercicioID) })),
    });
  },
  exercicio: async (id) => {
    const ex = acharExercicio(id);
    liberada(ex.missaoID);
    return esperar({
      exercicioID: ex.exercicioID, missaoID: ex.missaoID, titulo: ex.titulo, enunciado: ex.enunciado, dificuldade: ex.dificuldade,
      xpRecompensa: ex.xpRecompensa, concluido: ler().feitos.includes(id),
      exemplos: ex.casosTeste.filter((c) => !c.oculto).map((c) => ({ entrada: c.entrada, saidaEsperada: c.saidaEsperada })),
    });
  },
  enviar: async (id, codigo) => {
    const ex = acharExercicio(id);
    liberada(ex.missaoID);
    const e = ler();
    const antes = status(e.feitos);
    const casos = ex.casosTeste.map((c, i) => {
      const suaSaida = simularSaida(codigo, c.saidaEsperada);
      const aprovado = suaSaida === c.saidaEsperada;
      return { numero: i + 1, aprovado, oculto: c.oculto, ...(c.oculto ? {} : { entrada: c.entrada, saidaEsperada: c.saidaEsperada, suaSaida }) };
    });
    const aprovados = casos.filter((c) => c.aprovado).length;
    const aceito = aprovados === casos.length;
    const nivelAntes = nivel(e.xpTotal).nivel;
    let xpGanho = 0;
    if (aceito && !e.feitos.includes(id)) { xpGanho = ex.xpRecompensa; e.feitos.push(id); e.xpTotal += xpGanho; }
    e.envios[id] = [codigo, ...(e.envios[id] ?? [])].slice(0, 20);
    gravar(e);
    const depois = status(e.feitos);
    const n = nivel(e.xpTotal);
    return esperar({
      submissaoID: Date.now(), resultado: aceito ? 'aceito' : 'resposta_incorreta',
      mensagem: aceito
        ? 'Parabéns! Seu código passou em todos os testes.'
        : !/print\s*\(/.test(codigo)
          ? 'Seu código rodou, mas não mostrou nada na tela. Use print() para mostrar a resposta.'
          : `Seu código rodou, mas a resposta está diferente da esperada em ${casos.length - aprovados} de ${casos.length} testes. Compare a sua saída com a saída esperada, inclusive espaços e letras maiúsculas.`,
      casosAprovados: aprovados, totalCasos: casos.length, casos, xpGanho,
      jaConcluidoAntes: aceito && xpGanho === 0, subiuDeNivel: n.nivel > nivelAntes, ...n,
      missoesDesbloqueadas: [...depois.values()].filter((m) => antes.get(m.missaoID)?.status === 'bloqueada' && m.status !== 'bloqueada').map(({ missaoID, nome }) => ({ missaoID, nome })),
    }, 700);
  },
  historico: async (id) => esperar((ler().envios[id] ?? []).map((codigo, i) => ({ submissaoID: i, codigo, resultado: '', casosAprovados: 0, totalCasos: 0, dataEnvio: '' }))),
  progresso: async () => {
    const e = ler();
    const st = status(e.feitos);
    const lista = [...st.values()];
    return esperar({
      nome: e.nome, ...nivel(e.xpTotal), exerciciosConcluidos: e.feitos.length, totalExercicios: exercicios.length,
      missoesConcluidas: lista.filter((m) => m.status === 'concluida').length, totalMissoes: lista.length,
      proximaMissao: lista.find((m) => m.status === 'disponivel') ?? null,
      trilhas: trilhas.map((t) => ({ trilhaID: t.trilhaID, nome: t.nome, missoesConcluidas: t.missoes.filter((m) => st.get(m.missaoID)?.status === 'concluida').length, totalMissoes: t.missoes.length })),
    });
  },
};
