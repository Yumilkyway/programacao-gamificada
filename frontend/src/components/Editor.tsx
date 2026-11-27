import type { KeyboardEvent } from 'react';

// Editor de código (T2.3, RF03): números de linha, Tab vira 4 espaços,
// Enter mantém a indentação (e aumenta depois de ":"), Ctrl+Enter envia.
export default function Editor({ valor, aoMudar, aoEnviar }: { valor: string; aoMudar: (v: string) => void; aoEnviar: () => void }) {
  function teclas(e: KeyboardEvent<HTMLTextAreaElement>) {
    const t = e.currentTarget;
    const colocar = (texto: string) => {
      const ini = t.selectionStart;
      aoMudar(valor.slice(0, ini) + texto + valor.slice(t.selectionEnd));
      const pos = ini + texto.length;
      requestAnimationFrame(() => t.setSelectionRange(pos, pos));
    };
    if (e.key === 'Tab') {
      e.preventDefault();
      colocar('    ');
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      aoEnviar();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const linha = valor.slice(0, t.selectionStart).split('\n').pop() ?? '';
      let recuo = linha.match(/^\s*/)?.[0] ?? '';
      if (linha.trimEnd().endsWith(':')) recuo += '    ';
      colocar('\n' + recuo);
    }
  }

  const linhas = valor.split('\n').length;
  return (
    <div className="flex overflow-hidden rounded-xl bg-codigo font-mono text-[0.95rem] leading-6">
      <pre className="min-w-10 bg-[#181b26] px-2 py-3 text-right text-slate-500 select-none" aria-hidden>
        {Array.from({ length: linhas }, (_, i) => i + 1).join('\n')}
      </pre>
      <textarea
        className="flex-1 resize-none overflow-y-hidden bg-transparent p-3 whitespace-pre text-codigo-texto outline-none [tab-size:4] placeholder:text-slate-500"
        value={valor}
        rows={Math.max(12, linhas + 1)}
        onChange={(e) => aoMudar(e.target.value)}
        onKeyDown={teclas}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        aria-label="Seu código em Python"
        placeholder="# Escreva seu código Python aqui"
      />
    </div>
  );
}
