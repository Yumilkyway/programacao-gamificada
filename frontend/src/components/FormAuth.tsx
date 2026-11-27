import type { FormEvent, ReactNode } from 'react';

// Moldura das telas de login e cadastro (T1.5).
export function FormAuth({ titulo, subtitulo, aoEnviar, children }: { titulo: string; subtitulo: string; aoEnviar: (e: FormEvent) => void; children: ReactNode }) {
  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-primaria/15 to-xp/15 p-4">
      <form className="cartao flex w-full max-w-md flex-col gap-4" onSubmit={aoEnviar} noValidate>
        <div>
          <h1 className="text-2xl font-bold">🐍 {titulo}</h1>
          <p className="mt-1 text-suave">{subtitulo}</p>
        </div>
        {children}
      </form>
    </div>
  );
}

export function Campo({ rotulo, dica, ...props }: { rotulo: string; dica?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1 font-semibold">
      {rotulo}
      <input className="campo" {...props} />
      {dica && <small className="font-normal text-suave">{dica}</small>}
    </label>
  );
}

export function MsgErro({ texto }: { texto: string }) {
  return texto ? <p className="rounded-lg bg-erro-fundo px-3 py-2 text-erro">{texto}</p> : null;
}
