import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  GamificacaoService,
  InfoMissao,
} from '../gamificacao/gamificacao.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

// Leitura do conteúdo: trilhas, teoria, missões e exercícios (RF06, RF13, T2.5, T2.6).
@Injectable()
export class ConteudoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamificacao: GamificacaoService,
  ) {}

  async listarTrilhas(usuarioID: number) {
    const [trilhas, status] = await Promise.all([
      this.prisma.trilha.findMany({
        orderBy: { ordem: 'asc' },
        include: { missoes: { orderBy: { ordem: 'asc' } } },
      }),
      this.gamificacao.statusDasMissoes(usuarioID),
    ]);
    return trilhas.map((t) => ({
      trilhaID: t.trilhaID,
      nome: t.nome,
      descricao: t.descricao,
      ordem: t.ordem,
      missoes: t.missoes.map((m) => status.get(m.missaoID)),
    }));
  }

  async buscarTrilha(usuarioID: number, trilhaID: number) {
    const trilha = await this.prisma.trilha.findUnique({
      where: { trilhaID },
      include: {
        teorias: { orderBy: { ordem: 'asc' } },
        missoes: { orderBy: { ordem: 'asc' } },
      },
    });
    if (!trilha) throw new NotFoundException('Trilha não encontrada.');
    const status = await this.gamificacao.statusDasMissoes(usuarioID);
    return {
      trilhaID: trilha.trilhaID,
      nome: trilha.nome,
      descricao: trilha.descricao,
      teorias: trilha.teorias.map(
        ({ conteudoTeoricoID, titulo, texto, ordem }) => ({
          conteudoTeoricoID,
          titulo,
          texto,
          ordem,
        }),
      ),
      missoes: trilha.missoes.map((m) => status.get(m.missaoID)),
    };
  }

  async buscarMissao(usuarioID: number, missaoID: number) {
    const missao = await this.prisma.missao.findUnique({
      where: { missaoID },
      include: { exercicios: { orderBy: { ordem: 'asc' } } },
    });
    if (!missao) throw new NotFoundException('Missão não encontrada.');
    const info = await this.garantirLiberada(usuarioID, missaoID);

    const concluidos = await this.prisma.exercicioConcluido.findMany({
      where: {
        usuarioID,
        exercicioID: { in: missao.exercicios.map((e) => e.exercicioID) },
      },
    });
    const feitos = new Set(concluidos.map((c) => c.exercicioID));

    return {
      ...info,
      aproveitamentoMin: missao.aproveitamentoMin,
      exercicios: missao.exercicios.map((e) => ({
        exercicioID: e.exercicioID,
        titulo: e.titulo,
        dificuldade: e.dificuldade,
        xpRecompensa: e.xpRecompensa,
        ordem: e.ordem,
        concluido: feitos.has(e.exercicioID),
      })),
    };
  }

  async buscarExercicio(usuarioID: number, exercicioID: number) {
    const exercicio = await this.prisma.exercicio.findUnique({
      where: { exercicioID },
      include: {
        casosTeste: {
          where: { oculto: false },
          orderBy: { casoTesteID: 'asc' },
        },
      },
    });
    if (!exercicio) throw new NotFoundException('Exercício não encontrado.');
    await this.garantirLiberada(usuarioID, exercicio.missaoID);

    const concluido = await this.prisma.exercicioConcluido.findUnique({
      where: { usuarioID_exercicioID: { usuarioID, exercicioID } },
    });

    return {
      exercicioID: exercicio.exercicioID,
      missaoID: exercicio.missaoID,
      titulo: exercicio.titulo,
      enunciado: exercicio.enunciado,
      dificuldade: exercicio.dificuldade,
      xpRecompensa: exercicio.xpRecompensa,
      concluido: !!concluido,
      // Só os casos de teste NÃO ocultos aparecem, como exemplo para a pessoa.
      exemplos: exercicio.casosTeste.map((c) => ({
        entrada: c.entrada,
        saidaEsperada: c.saidaEsperada,
      })),
    };
  }

  // Lança erro 403 se a missão ainda estiver bloqueada (RF09).
  async garantirLiberada(
    usuarioID: number,
    missaoID: number,
  ): Promise<InfoMissao> {
    const info = (await this.gamificacao.statusDasMissoes(usuarioID)).get(
      missaoID,
    );
    if (!info) throw new NotFoundException('Missão não encontrada.');
    if (info.status === 'bloqueada') {
      const nomes = info.preRequisitos.map((p) => `"${p.nome}"`).join(', ');
      throw new ForbiddenException(
        `Missão bloqueada. Conclua antes: ${nomes}.`,
      );
    }
    return info;
  }
}
