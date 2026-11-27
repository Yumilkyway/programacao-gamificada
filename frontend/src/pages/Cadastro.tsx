import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Campo, FormAuth, MsgErro } from '../components/FormAuth';
import { emailValido, MSG_EMAIL } from '../validacao';

// Tela de cadastro (T1.5, RF01). LGPD (T1.8, RNF10): só nome, email e senha, com aceite do aviso de uso.
export default function Cadastro() {
  const { entrar } = useAuth();
  const navegar = useNavigate();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [aceite, setAceite] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    if (nome.trim().length < 2) return setErro('Digite seu nome.');
    if (!emailValido(email)) return setErro(MSG_EMAIL);
    if (senha.length < 8) return setErro('A senha deve ter pelo menos 8 caracteres.');
    if (!aceite) return setErro('É preciso aceitar o aviso de uso para criar a conta.');
    setEnviando(true);
    try {
      const { token, usuario } = await api.cadastro({ nome, email, senha, aceiteTermos: aceite });
      entrar(token, usuario);
      navegar('/', { replace: true }); // replace: o botão voltar não retorna ao formulário
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <FormAuth titulo="Criar conta" subtitulo="Aprenda programação resolvendo missões e ganhando XP." aoEnviar={enviar}>
      <Campo rotulo="Nome" value={nome} onChange={(e) => setNome(e.target.value)} required minLength={2} maxLength={100} autoComplete="name" />
      <Campo rotulo="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      <Campo rotulo="Senha" type="password" dica="Mínimo de 8 caracteres." value={senha} onChange={(e) => setSenha(e.target.value)} required minLength={8} autoComplete="new-password" />
      <div className="rounded-lg bg-fundo p-3 text-sm">
        <p className="mb-2">
          <strong>Aviso de uso:</strong> guardamos apenas seu nome, email e seu progresso nos exercícios, para mostrar
          seu XP e liberar as missões. Você pode apagar sua conta e todos os seus dados a qualquer momento na tela de perfil.
        </p>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" className="size-4 accent-primaria" checked={aceite} onChange={(e) => setAceite(e.target.checked)} />
          Li e aceito o aviso de uso
        </label>
      </div>
      <MsgErro texto={erro} />
      <button className="botao" disabled={enviando}>{enviando ? 'Criando...' : 'Criar conta'}</button>
      <p className="text-center">Já tem conta? <Link to="/login">Entrar</Link></p>
    </FormAuth>
  );
}
