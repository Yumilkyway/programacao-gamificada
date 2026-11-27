# Guia da API para o front-end

Endereço local: `http://localhost:3000`. Todas as respostas são JSON.
Os exemplos abaixo foram copiados de respostas reais da API.
A mesma lista de rotas aparece no Swagger, em `http://localhost:3000/docs`, onde dá para testar cada uma.

## Login e token

1. O front chama `POST /auth/cadastro` ou `POST /auth/login` e recebe `{ token, usuario }`.
2. Guarda o `token` (por exemplo no `localStorage`).
3. Manda em toda chamada: `Authorization: Bearer <token>`.
4. O token vale 7 dias. Se qualquer rota devolver **401**, o front apaga o token e volta para a tela de login.

```js
// Exemplo de função para o front
const API = 'http://localhost:3000';
export async function api(metodo, rota, corpo) {
  const token = localStorage.getItem('token');
  const res = await fetch(API + rota, {
    method: metodo,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const dados = await res.json();
  if (!res.ok) throw { status: res.status, mensagem: dados.message };
  return dados;
}
```

## Formato dos erros

```json
{ "message": "Missão bloqueada. Conclua antes: \"Primeiros passos\".", "error": "Forbidden", "statusCode": 403 }
```

Em erro de validação (400), `message` é uma **lista** de frases prontas para mostrar na tela:

```json
{
  "message": [
    "O nome deve ter entre 2 e 100 letras.",
    "Digite um email válido.",
    "A senha deve ter pelo menos 8 caracteres.",
    "É preciso aceitar o aviso de uso para criar a conta."
  ],
  "error": "Bad Request",
  "statusCode": 400
}
```

| Código | Quando |
|---|---|
| 400 | Campo inválido no corpo |
| 401 | Sem token, token vencido ou email/senha errados |
| 403 | Missão ou exercício ainda bloqueado |
| 404 | Trilha, missão ou exercício não existe |
| 409 | Email já cadastrado |
| 503 | O corretor (Judge0) está fora do ar |

## Objeto de nível

Aparece em `usuario`, em `/auth/eu`, em `/progresso` e na resposta do envio. Serve para a barra de XP.

```json
{ "xpTotal": 60, "nivel": 2, "xpInicioNivel": 50, "xpProximoNivel": 141, "porcentagemNivel": 10 }
```

`porcentagemNivel` (0 a 100) é quanto da barra está cheia.

---

## Conta

### `POST /auth/cadastro`
Corpo: `{ "nome": "Ana", "email": "ana@ex.com", "senha": "senha12345", "aceiteTermos": true }`
Resposta **201**:
```json
{
  "token": "eyJhbGciOi...",
  "usuario": { "usuarioID": 2, "nome": "Ana", "email": "ana@ex.com", "xpTotal": 0, "nivel": 1, "xpInicioNivel": 0, "xpProximoNivel": 50, "porcentagemNivel": 0 }
}
```
Regras: nome de 2 a 100 letras, email válido, senha com 8+ caracteres, `aceiteTermos` precisa ser `true`. Email repetido dá 409.

### `POST /auth/login`
Corpo: `{ "email": "ana@ex.com", "senha": "senha12345" }`. Resposta **200** igual à do cadastro. Errado: 401 "Email ou senha incorretos."

### `GET /auth/eu`
Devolve o mesmo objeto `usuario`.

### `DELETE /auth/eu`
Apaga a conta e todos os dados (LGPD). Resposta: `{ "mensagem": "Sua conta e seus dados foram apagados." }`

---

## Conteúdo

`status` de uma missão: `bloqueada`, `disponivel` ou `concluida`.

### `GET /trilhas` (tela de trilhas / mapa)
```json
[
  {
    "trilhaID": 1,
    "nome": "Variáveis, entrada e saída",
    "descricao": "Guardar valores, ler o que a pessoa digita e mostrar resultados na tela.",
    "ordem": 1,
    "missoes": [
      { "missaoID": 1, "nome": "Primeiros passos", "trilhaID": 1, "ordem": 1, "status": "disponivel",
        "exerciciosConcluidos": 0, "totalExercicios": 2, "preRequisitos": [] },
      { "missaoID": 2, "nome": "Fazendo contas", "trilhaID": 1, "ordem": 2, "status": "bloqueada",
        "exerciciosConcluidos": 0, "totalExercicios": 3,
        "preRequisitos": [{ "missaoID": 1, "nome": "Primeiros passos" }] }
    ]
  }
]
```

### `GET /trilhas/:id` (teoria da trilha)
Igual a um item de `/trilhas`, mais a teoria:
```json
"teorias": [
  { "conteudoTeoricoID": 1, "titulo": "Mostrando coisas na tela com print",
    "texto": "O comando print mostra um texto na tela.\n\nprint(\"Olá!\")\n\n...", "ordem": 1 }
]
```
O `texto` usa `\n` para quebrar linha. No front, use `white-space: pre-wrap`.

### `GET /missoes/:id` (lista de exercícios da missão)
403 se a missão estiver bloqueada.
```json
{
  "missaoID": 1, "nome": "Primeiros passos", "trilhaID": 1, "ordem": 1, "status": "disponivel",
  "exerciciosConcluidos": 0, "totalExercicios": 2, "preRequisitos": [], "aproveitamentoMin": 70,
  "exercicios": [
    { "exercicioID": 1, "titulo": "Olá, mundo", "dificuldade": "facil", "xpRecompensa": 20, "ordem": 1, "concluido": false },
    { "exercicioID": 2, "titulo": "Cumprimento", "dificuldade": "facil", "xpRecompensa": 20, "ordem": 2, "concluido": false }
  ]
}
```
`dificuldade`: `facil` (20 XP), `medio` (35 XP) ou `dificil` (50 XP).

### `GET /exercicios/:id` (tela do editor)
```json
{
  "exercicioID": 2, "missaoID": 1, "titulo": "Cumprimento",
  "enunciado": "Leia um nome e mostre \"Olá, <nome>!\".\n\nExemplo: se a entrada for Ana, a saída deve ser:\nOlá, Ana!",
  "dificuldade": "facil", "xpRecompensa": 20, "concluido": false,
  "exemplos": [{ "entrada": "Ana", "saidaEsperada": "Olá, Ana!" }]
}
```
Os casos de teste ocultos nunca aparecem aqui.

---

## Envio de código

### `POST /exercicios/:id/submissoes`
Corpo: `{ "codigo": "nome = input()\nprint(f\"Olá, {nome}!\")" }`. O envio entra na fila de correção e a resposta chega quando o Judge0 termina, em geral de 1 a 5 segundos (mostre um "Corrigindo...").
Resposta **201** (mesmo quando o código está errado: o erro do aluno não é erro da API):
```json
{
  "submissaoID": 21,
  "resultado": "aceito",
  "mensagem": "Parabéns! Seu código passou em todos os testes.",
  "casosAprovados": 2, "totalCasos": 2,
  "casos": [
    { "numero": 1, "aprovado": true, "oculto": false, "entrada": "Ana", "saidaEsperada": "Olá, Ana!", "suaSaida": "Olá, Ana!\n" },
    { "numero": 2, "aprovado": true, "oculto": true }
  ],
  "xpGanho": 20,
  "jaConcluidoAntes": false,
  "subiuDeNivel": false,
  "xpTotal": 40, "nivel": 1, "xpInicioNivel": 0, "xpProximoNivel": 50, "porcentagemNivel": 80,
  "missoesDesbloqueadas": [{ "missaoID": 2, "nome": "Fazendo contas" }]
}
```

| `resultado` | O que mostrar |
|---|---|
| `aceito` | Sucesso. Se `xpGanho > 0`, animação "+20 XP". Se `subiuDeNivel`, aviso de nível novo. Se `missoesDesbloqueadas` não estiver vazia, "Missão liberada!" |
| `resposta_incorreta` | `mensagem` + tabela com `casos` (entrada, esperado, sua saída) |
| `erro_sintaxe` | `mensagem` (já diz a linha quando dá) |
| `erro_execucao` | `mensagem` (já traz o erro do Python) |
| `tempo_excedido` | `mensagem` |

Se o exercício já tinha sido feito, `xpGanho` vem 0 e `jaConcluidoAntes` vem `true` (não dá XP duas vezes).
Nos casos com `oculto: true` só aparece se passou ou não.

### `GET /exercicios/:id/submissoes`
Últimas 20 tentativas, da mais nova para a mais antiga:
```json
[{ "submissaoID": 21, "codigo": "...", "resultado": "aceito", "casosAprovados": 2, "totalCasos": 2, "dataEnvio": "2026-11-26T12:03:19.512Z" }]
```

---

## Painel

### `GET /progresso`
```json
{
  "nome": "Ana",
  "xpTotal": 450, "nivel": 5, "xpInicioNivel": 400, "xpProximoNivel": 559, "porcentagemNivel": 31,
  "exerciciosConcluidos": 15, "totalExercicios": 15,
  "missoesConcluidas": 6, "totalMissoes": 6,
  "proximaMissao": { "missaoID": 3, "nome": "Decisões simples", "trilhaID": 2, "ordem": 1, "status": "disponivel",
                    "exerciciosConcluidos": 0, "totalExercicios": 2, "preRequisitos": [{ "missaoID": 2, "nome": "Fazendo contas" }] },
  "trilhas": [
    { "trilhaID": 1, "nome": "Variáveis, entrada e saída", "missoesConcluidas": 2, "totalMissoes": 2 }
  ]
}
```
`proximaMissao` é `null` quando a pessoa terminou tudo. Use para o botão "Continuar".

## Fluxo principal (ordem das telas)

1. Cadastro/Login → guarda o token
2. `GET /progresso` → painel com barra de XP e botão "Continuar"
3. `GET /trilhas` → mapa com missões bloqueadas/disponíveis/concluídas
4. `GET /trilhas/:id` → teoria
5. `GET /missoes/:id` → lista de exercícios
6. `GET /exercicios/:id` → editor
7. `POST /exercicios/:id/submissoes` → resultado, XP e missão liberada
