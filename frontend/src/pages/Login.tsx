import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../auth';
import { Campo, FormAuth, MsgErro } from '../components/FormAuth';
import { emailValido, MSG_EMAIL } from '../validacao';

// Tela de login (T1.5, RF01).
export default function Login() {
  const { entrar } = useAuth();
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setErro('');
    if (!emailValido(email)) return setErro(MSG_EMAIL);
    if (!senha) return setErro('Digite sua senha.');
    setEnviando(true);
    try {
      const { token, usuario } = await api.login({ email, senha });
      entrar(token, usuario);
      navegar('/', { replace: true }); // replace: o botão voltar não retorna ao formulário
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <FormAuth titulo="Entrar" subtitulo="Continue sua jornada aprendendo Python." aoEnviar={enviar}>
      <Campo rotulo="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" />
      <Campo rotulo="Senha" type="password" value={senha} onChange={(e) => setSenha(e.target.value)} required autoComplete="current-password" />
      <MsgErro texto={erro} />
      <button className="botao" disabled={enviando}>{enviando ? 'Entrando...' : 'Entrar'}</button>
      <p className="text-center">Ainda não tem conta? <Link to="/cadastro">Criar conta</Link></p>
    </FormAuth>
  );
}
