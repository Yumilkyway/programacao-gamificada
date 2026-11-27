// Curva de XP progressiva (RF18, T3.2).
//
// XP total necessário para CHEGAR ao nível n:
//   xpParaNivel(n) = base * (n - 1) ^ expoente
//
// Com base = 50 e expoente = 1.5:
//   nível 1 = 0 XP | nível 2 = 50 | nível 3 = 141 | nível 4 = 260 | nível 5 = 400 ...
// Quanto maior o expoente, mais difícil fica subir nos níveis altos.
// Os dois números podem ser trocados no .env (NIVEL_XP_BASE e NIVEL_EXPOENTE).

export interface CurvaNivel {
  base: number;
  expoente: number;
}

export const CURVA_PADRAO: CurvaNivel = { base: 50, expoente: 1.5 };

export function xpParaNivel(
  nivel: number,
  curva: CurvaNivel = CURVA_PADRAO,
): number {
  if (nivel <= 1) return 0;
  return Math.round(curva.base * Math.pow(nivel - 1, curva.expoente));
}

export function calcularNivel(
  xpTotal: number,
  curva: CurvaNivel = CURVA_PADRAO,
): number {
  let nivel = 1;
  while (xpTotal >= xpParaNivel(nivel + 1, curva)) nivel++;
  return nivel;
}

// Informações prontas para a barra de XP do front.
export function resumoNivel(xpTotal: number, curva: CurvaNivel = CURVA_PADRAO) {
  const nivel = calcularNivel(xpTotal, curva);
  const xpInicioNivel = xpParaNivel(nivel, curva);
  const xpProximoNivel = xpParaNivel(nivel + 1, curva);
  const porcentagem = Math.floor(
    ((xpTotal - xpInicioNivel) / (xpProximoNivel - xpInicioNivel)) * 100,
  );
  return {
    xpTotal,
    nivel,
    xpInicioNivel,
    xpProximoNivel,
    porcentagemNivel: porcentagem,
  };
}

// XP de cada exercício pela dificuldade (RF04, T3.1). Usado pelo seed.
export const XP_POR_DIFICULDADE: Record<string, number> = {
  facil: 20,
  medio: 35,
  dificil: 50,
};
