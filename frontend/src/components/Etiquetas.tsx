// Etiqueta de dificuldade e de XP do exercício (RF04).
const DIFICULDADE: Record<string, { texto: string; cor: string }> = {
  facil: { texto: 'Fácil', cor: 'bg-green-100 text-green-800' },
  medio: { texto: 'Médio', cor: 'bg-amber-100 text-amber-800' },
  dificil: { texto: 'Difícil', cor: 'bg-red-100 text-red-800' },
};

export function Dificuldade({ valor }: { valor: string }) {
  const d = DIFICULDADE[valor] ?? { texto: valor, cor: 'bg-slate-100' };
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${d.cor}`}>{d.texto}</span>;
}

export function Xp({ valor }: { valor: number }) {
  return <span className="font-bold text-xp-texto">+{valor} XP</span>;
}
