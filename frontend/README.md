# Front-end

Interface web do aplicativo gamificado, feita com **React + Vite + TypeScript + Tailwind CSS**, como definido na
Atividade 2.3 e no plano de implantação. É responsiva (computador e celular) e instalável como PWA.

## Como rodar

Precisa ter o back-end rodando antes (veja `../backend/README.md`).

```bash
cd frontend
npm install
cp .env.example .env   # só precisa mudar se a API não estiver em http://localhost:3000
npm run dev
```

Abra `http://localhost:5173`. Para gerar a versão final: `npm run build` (os arquivos vão para `dist/`).

## Ver só o layout, sem o back-end (modo demonstração)

```bash
cd frontend
npm install
npm run demo
```

Abra `http://localhost:5173`. Todas as telas funcionam com os exercícios do seed, e o progresso fica salvo só no navegador.
A correção é uma imitação, porque não roda Python de verdade. Se o `print` tiver só um texto fixo, como `print("Olá, mundo!")`, ela compara esse texto com a saída esperada, então dá para ver tanto o acerto quanto o erro. Se o `print` usar variáveis, ela considera certo. Serve só para ver as telas e apresentar o layout.
Uma faixa amarela no topo avisa que é o modo demonstração.

## Tarefas do planejamento (Atividade 3.1) atendidas

| Tarefa | O que foi feito | Onde está | Requisitos |
|---|---|---|---|
| T1.5 | Layout base, navegação, telas de cadastro e login | `App.tsx`, `components/Topo.tsx`, `components/FormAuth.tsx`, `pages/Login.tsx`, `pages/Cadastro.tsx` | RNF06, RNF07 |
| T1.8 | Aviso de uso no cadastro e opção de apagar a conta | `pages/Cadastro.tsx`, `pages/Perfil.tsx` | RNF10 |
| T2.3 | Tela do exercício: enunciado, editor de código, envio e resultado | `pages/Exercicio.tsx`, `components/Editor.tsx`, `components/ResultadoEnvio.tsx` | RF03 |
| T2.4 | Mensagens claras de erro de sintaxe, tempo excedido e resposta incorreta, caso por caso | `components/ResultadoEnvio.tsx` | RF11, RNF07 |
| T2.5 | Conteúdo teórico de cada trilha antes dos exercícios: a teoria aparece aberta no topo da missão, antes da lista de exercícios (dá para recolher). Na tela do exercício há um link discreto "Rever teoria". Também tem a página só de teoria pelo botão "Teoria" do painel | `components/TeoriaTrilha.tsx`, `pages/Missao.tsx`, `pages/Exercicio.tsx`, `pages/Trilha.tsx` | RF13 |
| T2.6 | Trilhas em ordem, com as missões e o bloqueio por pré-requisito | `pages/Painel.tsx`, `pages/Missao.tsx`, `components/CartaoMissao.tsx` | RF06, RF09 |
| T3.4 | Dashboard de progresso com XP, nível e missões concluídas | `pages/Painel.tsx`, `components/BarraXP.tsx` | RF07 |
| T3.5 | Feedback visual ao ganhar XP, subir de nível ou desbloquear missão | `components/Recompensa.tsx` | RF04, RF08 |

O cálculo do nível (T3.2) fica no back-end. O front só mostra o que a API devolve.

## Organização

| Arquivo / pasta | O que faz |
|---|---|
| `src/api.ts` | Todas as chamadas à API e os tipos das respostas. Guarda o token JWT e volta ao login se ele expirar (401) |
| `src/auth.tsx` | Guarda quem está logado e deixa disponível para todas as telas |
| `src/App.tsx` | Rotas. Telas internas só abrem com login |
| `src/pages/` | Uma tela por arquivo |
| `src/components/` | Peças reaproveitadas: topo, barra de XP, cartão de missão, editor, resultado, recompensa |
| `src/index.css` | Cores do tema e classes base do Tailwind (`cartao`, `botao`, `codigo`, `campo`) |
| `public/manifest.webmanifest` e `public/sw.js` | PWA (instalar o app no celular) |

O editor salva um rascunho do código no navegador, então a pessoa não perde o que escreveu ao trocar de tela.
