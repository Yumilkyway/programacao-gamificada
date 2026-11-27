import type { ExecucaoJudge0 } from '../judge0/judge0.service.js';

// Resultados possíveis (os mesmos textos que vão para a coluna Submissao.resultado).
export type Resultado =
  | 'aceito'
  | 'resposta_incorreta'
  | 'erro_sintaxe'
  | 'erro_execucao'
  | 'tempo_excedido';

// Tira diferenças que não importam: \r do Windows e espaços/linhas vazias no final.
export function normalizarSaida(texto: string): string {
  return texto
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((linha) => linha.trimEnd())
    .join('\n')
    .trim();
}

// Decide o resultado de UM caso de teste.
export function classificarCaso(
  execucao: ExecucaoJudge0,
  saidaEsperada: string,
): Resultado {
  const erro = execucao.stderr;
  if (execucao.statusId === 5) return 'tempo_excedido';
  if (/SyntaxError|IndentationError|TabError/.test(erro)) return 'erro_sintaxe';
  if (execucao.statusId === 6) return 'erro_sintaxe';
  if (execucao.statusId >= 7 && execucao.statusId <= 12) return 'erro_execucao';
  if (execucao.statusId !== 3 && execucao.statusId !== 4)
    return 'erro_execucao';
  return normalizarSaida(execucao.stdout) === normalizarSaida(saidaEsperada)
    ? 'aceito'
    : 'resposta_incorreta';
}

// Junta os casos num resultado só. O erro mais "grave" ganha.
export function resultadoGeral(resultados: Resultado[]): Resultado {
  const ordem: Resultado[] = [
    'erro_sintaxe',
    'erro_execucao',
    'tempo_excedido',
    'resposta_incorreta',
  ];
  return ordem.find((r) => resultados.includes(r)) ?? 'aceito';
}

// Mensagens simples para quem está começando (RF11, RNF07, T2.4).
export function mensagemAmigavel(
  resultado: Resultado,
  aprovados: number,
  total: number,
  stderr = '',
): string {
  switch (resultado) {
    case 'aceito':
      return 'Parabéns! Seu código passou em todos os testes.';
    case 'resposta_incorreta':
      return `Seu código rodou, mas a resposta está diferente da esperada em ${total - aprovados} de ${total} testes. Compare a sua saída com a saída esperada, inclusive espaços e letras maiúsculas.`;
    case 'erro_sintaxe': {
      const linha = /line (\d+)/.exec(stderr)?.[1];
      const onde = linha ? ` na linha ${linha}` : '';
      return `Tem um erro de escrita no código${onde}. Confira parênteses, aspas, dois-pontos (:) e a indentação (os espaços no começo da linha).`;
    }
    case 'erro_execucao': {
      const ultimaLinha = stderr.trim().split('\n').pop() ?? '';
      return `O código começou a rodar, mas parou com um erro${ultimaLinha ? `: ${ultimaLinha}` : '.'} Confira se as variáveis têm o tipo certo (por exemplo, use int(input()) para ler números).`;
    }
    case 'tempo_excedido':
      return 'Seu código demorou demais para terminar. Confira se algum laço (while ou for) nunca para.';
  }
}
