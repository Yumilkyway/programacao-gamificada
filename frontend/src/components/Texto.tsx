// Mostra textos do conteúdo em parágrafos. Trechos que parecem código ficam em bloco de código (T2.5, RF13).
export default function Texto({ texto }: { texto: string }) {
  // É código quando começa como código e nenhuma linha termina com ponto final (frase).
  const pareceCodigo = (p: string) =>
    /^(print|input|if |for |while |def |[a-z_]+\s*=|[a-z_]+\()/.test(p.trim()) &&
    !p.split('\n').some((linha) => linha.trim().endsWith('.'));
  return (
    <>
      {texto.split('\n\n').map((p, i) =>
        pareceCodigo(p) ? <pre key={i} className="codigo">{p}</pre> : <p key={i} className="my-2 whitespace-pre-wrap">{p}</p>,
      )}
    </>
  );
}
