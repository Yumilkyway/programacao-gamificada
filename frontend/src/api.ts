// Cliente da API (back-end NestJS).
// O endereço vem do arquivo .env (VITE_API_URL). Se não tiver, usa o padrão local.
import { apiDemo } from './demo';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const CHAVE_TOKEN = 'token';

export function salvarToken(token: string | null) {
  if (token) localStorage.setItem(CHAVE_TOKEN, token);
  else localStorage.removeItem(CHAVE_TOKEN);
}

export function lerToken() {
  return localStorage.getItem(CHAVE_TOKEN);
}

// Erro com a mensagem amigável que o back-end manda.
export class ErroApi extends Error {
  status: number;
  constructor(status: number, mensagem: string) {
    super(mensagem);
    this.status = status;
  }
}

// Chamado quando o token expira (401), para o app voltar ao login.
let aoExpirar: () => void = () => {};
export function quandoSessaoExpirar(fn: () => void) {
  aoExpirar = fn;
}

async function requisicao<T>(caminho: string, opcoes: RequestInit = {}): Promise<T> {
  const token = lerToken();
  let resposta: Response;
  try {
    resposta = await fetch(API_URL + caminho, {
      ...opcoes,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...opcoes.headers,
      },
    });
  } catch {
    throw new ErroApi(0, 'Não foi possível conectar ao servidor. Verifique se a API está ligada.');
  }

  const corpo = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    // O ValidationPipe do NestJS manda "message" como texto ou lista de textos.
    const msg = corpo?.message;
    const texto = Array.isArray(msg) ? msg.join(' ') : msg || 'Algo deu errado. Tente de novo.';
    if (resposta.status === 401 && token) aoExpirar();
    throw new ErroApi(resposta.status, texto);
  }
  return corpo as T;
}

// ---------- Tipos (mesmo formato que o back-end devolve) ----------

export interface Nivel {
  xpTotal: number;
  nivel: number;
  xpInicioNivel: number;
  xpProximoNivel: number;
  porcentagemNivel: number;
}

export interface Usuario extends Nivel {
  usuarioID: number;
  nome: string;
  email: string;
}

export type StatusMissao = 'bloqueada' | 'disponivel' | 'concluida';

export interface InfoMissao {
  missaoID: number;
  nome: string;
  trilhaID: number;
  ordem: number;
  status: StatusMissao;
  exerciciosConcluidos: number;
  totalExercicios: number;
  preRequisitos: { missaoID: number; nome: string }[];
}

export interface Trilha {
  trilhaID: number;
  nome: string;
  descricao: string;
  ordem: number;
  missoes: InfoMissao[];
}

export interface TrilhaDetalhe extends Omit<Trilha, 'ordem'> {
  teorias: { conteudoTeoricoID: number; titulo: string; texto: string; ordem: number }[];
}

export interface ExercicioResumo {
  exercicioID: number;
  titulo: string;
  dificuldade: string;
  xpRecompensa: number;
  ordem: number;
  concluido: boolean;
}

export interface MissaoDetalhe extends InfoMissao {
  aproveitamentoMin: number;
  exercicios: ExercicioResumo[];
}

export interface Exercicio {
  exercicioID: number;
  missaoID: number;
  titulo: string;
  enunciado: string;
  dificuldade: string;
  xpRecompensa: number;
  concluido: boolean;
  exemplos: { entrada: string; saidaEsperada: string }[];
}

export interface CasoResultado {
  numero: number;
  aprovado: boolean;
  oculto: boolean;
  entrada?: string;
  saidaEsperada?: string;
  suaSaida?: string;
  erro?: string;
}

export interface ResultadoSubmissao extends Nivel {
  submissaoID: number;
  resultado: string;
  mensagem: string;
  casosAprovados: number;
  totalCasos: number;
  casos: CasoResultado[];
  xpGanho: number;
  jaConcluidoAntes: boolean;
  subiuDeNivel: boolean;
  missoesDesbloqueadas: { missaoID: number; nome: string }[];
}

export interface Tentativa {
  submissaoID: number;
  codigo: string;
  resultado: string;
  casosAprovados: number;
  totalCasos: number;
  dataEnvio: string;
}

export interface Progresso extends Nivel {
  nome: string;
  exerciciosConcluidos: number;
  totalExercicios: number;
  missoesConcluidas: number;
  totalMissoes: number;
  proximaMissao: InfoMissao | null;
  trilhas: { trilhaID: number; nome: string; missoesConcluidas: number; totalMissoes: number }[];
}

// ---------- Rotas ----------

const apiReal = {
  cadastro: (dados: { nome: string; email: string; senha: string; aceiteTermos: boolean }) =>
    requisicao<{ token: string; usuario: Usuario }>('/auth/cadastro', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),
  login: (dados: { email: string; senha: string }) =>
    requisicao<{ token: string; usuario: Usuario }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(dados),
    }),
  eu: () => requisicao<Usuario>('/auth/eu'),
  apagarConta: () => requisicao<{ mensagem: string }>('/auth/eu', { method: 'DELETE' }),
  trilhas: () => requisicao<Trilha[]>('/trilhas'),
  trilha: (id: number) => requisicao<TrilhaDetalhe>(`/trilhas/${id}`),
  missao: (id: number) => requisicao<MissaoDetalhe>(`/missoes/${id}`),
  exercicio: (id: number) => requisicao<Exercicio>(`/exercicios/${id}`),
  enviar: (id: number, codigo: string) =>
    requisicao<ResultadoSubmissao>(`/exercicios/${id}/submissoes`, {
      method: 'POST',
      body: JSON.stringify({ codigo }),
    }),
  historico: (id: number) => requisicao<Tentativa[]>(`/exercicios/${id}/submissoes`),
  progresso: () => requisicao<Progresso>('/progresso'),
};

// Modo demonstração (npm run demo): usa dados de exemplo, sem precisar do back-end.
export const MODO_DEMO = import.meta.env.VITE_MODO_DEMO === 'true';
export const api: typeof apiReal = MODO_DEMO ? apiDemo : apiReal;
