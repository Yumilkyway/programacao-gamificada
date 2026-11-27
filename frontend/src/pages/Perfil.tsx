import { useState } from 'react';
import { api } from '../api';
import { useAuth } from '../auth';
import BarraXP from '../components/BarraXP';
import { MsgErro } from '../components/FormAuth';

// Perfil: dados da conta, sair e apagar a conta com todos os dados (T1.8, RNF10).
export default function Perfil() {
  const { usuario, sair } = useAuth();
  const [confirmando, setConfirmando] = useState(false);
  const [erro, setErro] = useState('');
  if (!usuario) return null;

  async function apagar() {
    try {
      await api.apagarConta();
      Object.keys(localStorage).filter((k) => k.startsWith('rascunho-')).forEach((k) => localStorage.removeItem(k));
      sair();
    } catch (e) {
      setErro((e as Error).message);
    }
  }

  return (
    <section className="cartao">
      <h1 className="mb-3 text-2xl font-bold">Meu perfil</h1>
      <p><strong>Nome:</strong> {usuario.nome}</p>
      <p><strong>Email:</strong> {usuario.email}</p>
      <BarraXP nivel={usuario} />
      <button className="botao botao-sec" onClick={sair}>Sair</button>

      <hr className="my-6 border-borda" />
      <h3 className="text-lg font-bold">Apagar conta</h3>
      <p className="mb-3 text-suave">Apaga sua conta e todos os seus dados (progresso, XP e códigos enviados). Não dá para desfazer.</p>
      {!confirmando ? (
        <button className="botao botao-perigo" onClick={() => setConfirmando(true)}>Apagar minha conta</button>
      ) : (
        <div className="flex flex-wrap items-center gap-3">
          <span>Tem certeza?</span>
          <button className="botao botao-perigo" onClick={apagar}>Sim, apagar tudo</button>
          <button className="botao botao-sec" onClick={() => setConfirmando(false)}>Cancelar</button>
        </div>
      )}
      <div className="mt-3"><MsgErro texto={erro} /></div>
    </section>
  );
}
