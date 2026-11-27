# Back-end (API)

API do aplicativo gamificado, feita com **NestJS + TypeScript + Prisma + PostgreSQL**, como definido na Atividade 2.3.
A correção dos códigos passa por uma **fila BullMQ (Redis)** e é feita pelo **Judge0**.
Login com **Passport + JWT** e senhas com **Argon2**. Documentação automática com **Swagger**.

## Como rodar (primeira vez)

Precisa ter instalado: Node.js 22 ou mais novo e Docker.

```bash
# 1. Na RAIZ do repositório: sobe o Postgres e o Redis
docker compose up -d

# 2. Entra na pasta do back-end e instala as dependências
cd backend
npm install

# 3. Cria o arquivo .env a partir do exemplo (e ajusta o Judge0, veja abaixo)
cp .env.example .env

# 4. Cria as tabelas e carrega os exercícios
npm run db:migrate
npm run db:seed

# 5. Liga a API em modo desenvolvimento (reinicia sozinha quando salva um arquivo)
npm run start:dev
```

A API fica em `http://localhost:3000`. Abrindo esse endereço no navegador aparece `{"status":"ok"}`.

**Documentação (Swagger):** `http://localhost:3000/docs`. Lá dá para ver e testar todas as rotas.
Faça login em `POST /auth/login`, copie o `token`, clique em **Authorize** e cole.

## Judge0 (corretor)

O back-end manda o código da pessoa para o Judge0, que roda tudo num ambiente isolado,
com limite de tempo e memória (RNF01, RNF02, RNF03). Duas opções:

1. **Judge0 online (mais rápido de configurar):** criar conta na RapidAPI, assinar o plano gratuito do
   "Judge0 CE" e colocar no `.env`:
   `JUDGE0_URL="https://judge0-ce.p.rapidapi.com"` e `JUDGE0_RAPIDAPI_KEY="sua-chave"`.
   O plano gratuito tem um limite diário de envios. Cada caso de teste conta como um envio.
2. **Judge0 na própria máquina:** seguir o guia oficial de instalação do Judge0 (docker compose).
   Funciona melhor em Linux ou WSL. Deixar `JUDGE0_URL="http://localhost:2358"`.

3. **Sem Judge0 (só para desenvolver ou apresentar):** em outro terminal, rode
   `python3 scripts/judge0-local.py` e deixe `JUDGE0_URL="http://localhost:2358"`.
   Ele imita o Judge0 e roda o Python direto na máquina, **sem isolamento**. Nunca use em produção.

Se o Judge0 não responder, a API devolve erro 503 com a mensagem "O corretor está fora do ar".

## Organização do código

Cada pasta em `src/` é um módulo, seguindo o diagrama de arquitetura (Atividade 2.2):

| Pasta | O que faz | Requisitos |
|---|---|---|
| `auth/` | Cadastro, login (Argon2 + Passport + JWT), ver e apagar a própria conta | RF01, RNF10, RNF11 |
| `conteudo/` | Trilhas, teoria, missões e exercícios | RF06, RF09, RF13 |
| `judge0/` | Conversa com o Judge0 | RF03, RNF01 a RNF03 |
| `submissoes/` | Envio do código, fila de correção (BullMQ), correção e mensagens de erro | RF03, RF04, RF11, RNF05, RNF07, RNF12 |
| `gamificacao/` | Curva de nível e bloqueio por pré-requisito | RF09, RF18 |
| `progresso/` | Dados do painel do estudante | RF07 |
| `prisma/` | Conexão com o banco | |

O schema do banco fica em `../database/schema.prisma` e os exercícios em `../database/seeds/conteudo.json`.
Para adicionar exercícios, basta editar o JSON e rodar `npm run db:seed` de novo
(o seed apaga e recria o conteúdo e zera o progresso, então use só em desenvolvimento).

## Rotas da API

O guia completo para o front, com exemplos reais de cada resposta e os códigos de erro, está em [`API.md`](API.md).

Todas, menos cadastro e login, precisam do cabeçalho `Authorization: Bearer <token>`.

| Método | Rota | Para quê |
|---|---|---|
| POST | `/auth/cadastro` | Criar conta. Corpo: `{ nome, email, senha, aceiteTermos: true }`. Devolve `{ token, usuario }` |
| POST | `/auth/login` | Entrar. Corpo: `{ email, senha }`. Devolve `{ token, usuario }` |
| GET | `/auth/eu` | Dados da pessoa logada (nome, XP, nível) |
| DELETE | `/auth/eu` | Apagar a conta e todos os dados (LGPD) |
| GET | `/trilhas` | Trilhas com as missões e o status de cada uma (`bloqueada`, `disponivel`, `concluida`) |
| GET | `/trilhas/:id` | Uma trilha com a teoria e as missões |
| GET | `/missoes/:id` | Uma missão com os exercícios (403 se estiver bloqueada) |
| GET | `/exercicios/:id` | Enunciado e exemplos (só os casos de teste não ocultos) |
| POST | `/exercicios/:id/submissoes` | Enviar código. Corpo: `{ codigo }`. Devolve resultado, mensagem, XP ganho, nível, se subiu de nível e as missões desbloqueadas |
| GET | `/exercicios/:id/submissoes` | Últimas 20 tentativas da pessoa nesse exercício |
| GET | `/progresso` | Dados do painel: XP, nível, % da barra, exercícios e missões concluídas, próxima missão |

Exemplo de resposta do envio:

```json
{
  "resultado": "aceito",
  "mensagem": "Parabéns! Seu código passou em todos os testes.",
  "casosAprovados": 3, "totalCasos": 3,
  "xpGanho": 20, "xpTotal": 60, "nivel": 2, "subiuDeNivel": true,
  "porcentagemNivel": 10,
  "missoesDesbloqueadas": [{ "missaoID": 3, "nome": "Decisões simples" }]
}
```

Valores possíveis de `resultado`: `aceito`, `resposta_incorreta`, `erro_sintaxe`, `erro_execucao`, `tempo_excedido`.

CORS: `FRONTEND_URL` no `.env` aceita mais de um endereço separado por vírgula (ex.: `"http://localhost:5173,http://localhost:3001"`).

## Testes e GitHub Actions

A cada envio ao GitHub, o arquivo `.github/workflows/backend.yml` (na raiz) roda o lint, o build e os testes automaticamente.


```bash
npm test           # testes da curva de nível e da correção
npm run test:e2e   # sobe a API e testa rotas básicas (precisa do .env, do Postgres e do Redis)
npm run lint       # ESLint: confere o padrão do código
```

## Simplificações desta versão (para documentar)

- O front espera a correção terminar na mesma requisição (a API coloca o envio na fila do BullMQ e aguarda o resultado). Avisar o front por WebSocket fica para uma próxima versão.
- O Redis é usado só para a fila. O cache de ranking e streak entra junto com essas funcionalidades.
- Turma, ranking, moedas, streak, badges, notificações e questionário de perfil ficam como trabalho futuro (Atividade 3.1).
