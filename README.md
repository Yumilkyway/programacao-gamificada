# Aplicativo gamificado para o ensino de lógica de programação

Aplicativo que apoia estudantes iniciantes em programação por meio de gamificação: o estudante lê um conceito, resolve exercícios com correção automática, ganha XP, sobe de nível e desbloqueia as próximas missões da trilha.

Projeto da disciplina **Construção de Aplicações Utilizando Frameworks** — Tecnologia em Análise e Desenvolvimento de Sistemas, IFPR Campus Londrina.

**Equipe:** Fernanda Yumi Tomoi e Victória Camile Campos Bertuchi

![Painel do estudante](docs/telas/03-painel.png)

## O que o aplicativo faz

- **Cadastro e login** com aviso de uso (LGPD) e opção de apagar a própria conta.
- **Trilhas de aprendizagem** em ordem, divididas em missões. Cada missão só abre depois que a anterior é concluída.
- **Teoria antes da prática:** cada trilha mostra o conceito antes dos exercícios.
- **Editor de código** no navegador, que salva um rascunho automaticamente.
- **Correção automática** dos códigos em Python, feita num ambiente isolado, com limite de tempo e memória.
- **Mensagens de erro claras:** erro de sintaxe, tempo excedido e resposta incorreta, caso por caso.
- **Gamificação:** XP por exercício resolvido, níveis, barra de progresso e aviso visual ao subir de nível ou desbloquear uma missão.
- **Painel de progresso** com XP, nível, missões concluídas e a próxima missão.
- **Responsivo e instalável** no celular (PWA).

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Front-end | React, Vite, TypeScript, Tailwind CSS, React Router (PWA) |
| Back-end | NestJS, TypeScript, Passport + JWT, Argon2, Swagger |
| Banco de dados | PostgreSQL com Prisma (migrations e seed) |
| Fila de correção | Redis + BullMQ |
| Sandbox de execução | Judge0 (execução isolada do código dos estudantes) |
| Testes e CI | Vitest, ESLint e GitHub Actions |
| Ambiente local | Docker Compose (Postgres e Redis) |

## Estrutura do repositório

```
.
├── .github/workflows/    GitHub Actions: lint, build e testes do back-end
├── backend/              API, autenticação e correção automática
├── frontend/             Telas, editor de código e dashboard
├── sandbox/              Execução isolada do código dos estudantes
├── database/
│   ├── migrations/       Evolução do esquema do banco
│   ├── seeds/            Dados iniciais (trilhas e exercícios)
│   └── schema.prisma     Modelo do banco
├── docs/                 Requisitos, modelagem, planejamento e telas
├── docker-compose.yml    Sobe o Postgres e o Redis
└── README.md
```

Mais detalhes em [`backend/README.md`](backend/README.md), [`backend/API.md`](backend/API.md) e [`frontend/README.md`](frontend/README.md).

## Como rodar na sua máquina

### Pré-requisitos

- [Node.js](https://nodejs.org) 22 ou mais novo
- [Docker](https://www.docker.com) (Docker Desktop no Windows)
- [Python 3](https://www.python.org), só se for usar o corretor de teste (passo 4)
- Git

### 1. Baixar o projeto

```bash
git clone https://github.com/Yumilkyway/programacao-gamificada.git
cd programacao-gamificada
```

### 2. Subir o banco e o Redis

Na raiz do repositório:

```bash
docker compose up -d
```

### 3. Preparar o back-end

```bash
cd backend
npm install
cp .env.example .env
npm run db:migrate
npm run db:seed
```

O `db:migrate` cria as tabelas e o `db:seed` carrega as trilhas e os exercícios.

### 4. Ligar o corretor (Judge0)

Escolha uma opção e ajuste o `JUDGE0_URL` no `backend/.env`:

- **Para desenvolver ou apresentar:** em outro terminal, dentro de `backend/`, rode `npm run judge0:local`. Ele imita o Judge0, mas **não é isolado**, então use só na sua máquina.
- **Judge0 online:** plano gratuito do "Judge0 CE" na RapidAPI. Preencha `JUDGE0_URL` e `JUDGE0_RAPIDAPI_KEY`.
- **Judge0 local de verdade:** siga o guia oficial do Judge0 (funciona melhor em Linux ou WSL).

### 5. Ligar a API

```bash
npm run start:dev
```

A API fica em `http://localhost:3000` e a documentação (Swagger) em `http://localhost:3000/docs`.

### 6. Ligar o front-end

Em outro terminal, a partir da raiz:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Abra `http://localhost:5173` no navegador.

### Só ver as telas, sem back-end (modo demonstração)

```bash
cd frontend
npm install
npm run demo
```

Abra `http://localhost:5173`. Todas as telas funcionam com os exercícios do seed e o progresso fica salvo no navegador. A correção é uma imitação, serve só para apresentar o layout.

## Testes e integração contínua

Dentro de `backend/`:

```bash
npm test           # testes da curva de nível e da correção
npm run test:e2e   # testa as rotas da API (precisa do Postgres e do Redis ligados)
npm run lint       # confere o padrão do código
```

A cada envio ao GitHub, o workflow [`.github/workflows/backend.yml`](.github/workflows/backend.yml) roda o lint, o build e os testes automaticamente.

## Telas

| Login | Missão | Exercício |
|---|---|---|
| ![Login](docs/telas/01-login.png) | ![Missão](docs/telas/04-missao.png) | ![Exercício](docs/telas/12-exercicio.png) |

| Resposta errada | Ganhou XP | Missão desbloqueada |
|---|---|---|
| ![Resposta errada](docs/telas/13-resposta-errada.png) | ![XP](docs/telas/06-xp.png) | ![Desbloqueio](docs/telas/07-desbloqueio.png) |

| No celular | Teoria antes da prática | Modo demonstração |
|---|---|---|
| ![Celular](docs/telas/09-celular.png) | ![Teoria](docs/telas/11-teoria-primeiro.png) | ![Demonstração](docs/telas/10-modo-demonstracao.png) |

## Próximos passos

Turma, ranking, moedas, sequência de dias (streak), badges, notificações e questionário de perfil ficam como trabalho futuro (Atividade 3.1).
