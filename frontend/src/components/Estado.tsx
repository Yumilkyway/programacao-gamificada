// Mensagens padrão de "carregando" e "erro".
export function Carregando() {
  return <p className="px-4 py-12 text-center text-suave">Carregando...</p>;
}

export function Erro({ mensagem, tentar }: { mensagem: string; tentar?: () => void }) {
  return (
    <div className="my-3 rounded-xl bg-erro-fundo px-4 py-3 text-erro">
      <p>{mensagem}</p>
      {tentar && <button className="botao botao-sec mt-2" onClick={tentar}>Tentar de novo</button>}
    </div>
  );
}
