// Carrega as trilhas, teorias, missões e exercícios do arquivo database/seeds/conteudo.json (T1.7, T2.8).
// Rodar dentro da pasta backend:  npx prisma db seed
//
// ATENÇÃO: o seed APAGA o conteúdo antigo e o progresso (submissões e XP) antes de carregar de novo.
// As contas de usuário continuam existindo, mas com o XP zerado. Use só em desenvolvimento.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { XP_POR_DIFICULDADE } from '../src/gamificacao/nivel.js';

interface ConteudoJson {
  trilhas: {
    nome: string;
    descricao?: string;
    teorias: { titulo: string; texto: string }[];
    missoes: {
      chave: string; // apelido usado só para ligar os pré-requisitos dentro do JSON
      nome: string;
      aproveitamentoMin?: number;
      preRequisitos: string[];
      exercicios: {
        titulo: string;
        enunciado: string;
        dificuldade: 'facil' | 'medio' | 'dificil';
        xpRecompensa?: number;
        casosTeste: {
          entrada: string;
          saidaEsperada: string;
          oculto?: boolean;
        }[];
      }[];
    }[];
  }[];
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});
const arquivo = join(import.meta.dirname, '../../database/seeds/conteudo.json');
const conteudo: ConteudoJson = JSON.parse(readFileSync(arquivo, 'utf8'));

async function main() {
  // 1) limpa (na ordem certa, por causa das chaves estrangeiras)
  await prisma.$transaction([
    prisma.submissao.deleteMany(),
    prisma.exercicioConcluido.deleteMany(),
    prisma.usuario.updateMany({ data: { xpTotal: 0 } }),
    prisma.casoTeste.deleteMany(),
    prisma.exercicio.deleteMany(),
    prisma.missaoPreRequisito.deleteMany(),
    prisma.missao.deleteMany(),
    prisma.conteudoTeorico.deleteMany(),
    prisma.trilha.deleteMany(),
  ]);

  // 2) cria tudo de novo
  const idPorChave = new Map<string, number>();
  let totalExercicios = 0;

  for (const [i, t] of conteudo.trilhas.entries()) {
    const trilha = await prisma.trilha.create({
      data: {
        nome: t.nome,
        descricao: t.descricao,
        ordem: i + 1,
        teorias: {
          create: t.teorias.map((teo, j) => ({
            titulo: teo.titulo,
            texto: teo.texto,
            ordem: j + 1,
          })),
        },
      },
    });

    for (const [j, m] of t.missoes.entries()) {
      const missao = await prisma.missao.create({
        data: {
          trilhaID: trilha.trilhaID,
          nome: m.nome,
          ordem: j + 1,
          aproveitamentoMin: m.aproveitamentoMin ?? 70,
          exercicios: {
            create: m.exercicios.map((e, k) => ({
              titulo: e.titulo,
              enunciado: e.enunciado,
              dificuldade: e.dificuldade,
              xpRecompensa: e.xpRecompensa ?? XP_POR_DIFICULDADE[e.dificuldade],
              ordem: k + 1,
              casosTeste: {
                create: e.casosTeste.map((c) => ({
                  ...c,
                  oculto: c.oculto ?? false,
                })),
              },
            })),
          },
        },
      });
      idPorChave.set(m.chave, missao.missaoID);
      totalExercicios += m.exercicios.length;
    }
  }

  // 3) liga os pré-requisitos (depois que todas as missões já existem)
  for (const t of conteudo.trilhas) {
    for (const m of t.missoes) {
      for (const pre of m.preRequisitos) {
        const prerequisitoID = idPorChave.get(pre);
        if (!prerequisitoID)
          throw new Error(
            `Pré-requisito "${pre}" da missão "${m.nome}" não existe no JSON.`,
          );
        await prisma.missaoPreRequisito.create({
          data: { missaoID: idPorChave.get(m.chave)!, prerequisitoID },
        });
      }
    }
  }

  console.log(
    `Seed concluído: ${conteudo.trilhas.length} trilhas, ${idPorChave.size} missões, ${totalExercicios} exercícios.`,
  );
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
