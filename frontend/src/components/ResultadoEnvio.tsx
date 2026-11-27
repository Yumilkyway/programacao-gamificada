import type { ReactNode } from 'react';
import type { ResultadoSubmissao } from '../api';

// Resultado da correção, caso por caso, com mensagem clara (T2.3, T2.4, RF03, RF11, RNF07).
// Dos casos ocultos a pessoa só vê se passou ou não.
export default function ResultadoEnvio({ resultado, acao }: { resultado: ResultadoSubmissao; acao?: ReactNode }) {
  const acertou = resultado.resultado === 'aceito';
  return (
    <div className={`mt-4 rounded-xl border p-4 ${acertou ? 'border-green-200 bg-ok-fundo' : 'border-red-200 bg-erro-fundo'}`}>
      <strong>{acertou ? '🎉 ' : '❌ '}{resultado.mensagem}</strong>
      <p className="mt-1">{resultado.casosAprovados} de {resultado.totalCasos} testes passaram.</p>
      {resultado.jaConcluidoAntes && <p className="text-suave">Você já tinha resolvido este exercício, então não ganha XP de novo.</p>}
      <ul className="mt-2">
        {resultado.casos.map((c) => (
          <li key={c.numero} className={`py-1 ${c.aprovado ? 'text-ok' : 'text-erro'}`}>
            {c.aprovado ? '✔' : '✘'} Teste {c.numero}{c.oculto ? ' (oculto)' : ''}
            {!c.oculto && !c.aprovado && (
              <div className="mt-1 grid gap-2 text-texto sm:grid-cols-3">
                <Bloco rotulo="Entrada" texto={c.entrada || '(nenhuma)'} />
                <Bloco rotulo="Esperado" texto={c.saidaEsperada ?? ''} />
                <Bloco rotulo="Sua saída" texto={c.suaSaida || '(nada)'} />
                {c.erro && <div className="sm:col-span-3"><Bloco rotulo="Erro" texto={c.erro} /></div>}
              </div>
            )}
          </li>
        ))}
      </ul>
      {acertou && acao && <div className="mt-3 flex justify-end">{acao}</div>}
    </div>
  );
}

export function Bloco({ rotulo, texto }: { rotulo: string; texto: string }) {
  return (
    <div>
      <small className="text-suave">{rotulo}</small>
      <pre className="codigo">{texto}</pre>
    </div>
  );
}
