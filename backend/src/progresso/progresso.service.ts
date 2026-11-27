import { Injectable } from '@nestjs/common';
import { GamificacaoService } from '../gamificacao/gamificacao.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

// Dados do painel de progresso do estudante (RF07, T3.4).
@Injectable()
export class ProgressoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly gamificacao: GamificacaoService,
  ) {}

  async resumo(usuarioID: number) {
    const [usuario, trilhas, totalExercicios, exerciciosConcluidos, status] =
      await Promise.all([
        this.prisma.usuario.findUniqueOrThrow({ where: { usuarioID } }),
        this.prisma.trilha.findMany({
          orderBy: { ordem: 'asc' },
          include: { missoes: { select: { missaoID: true } } },
        }),
        this.prisma.exercicio.count(),
        this.prisma.exercicioConcluido.count({ where: { usuarioID } }),
        this.gamificacao.statusDasMissoes(usuarioID),
      ]);

    const missoes = [...status.values()];
    return {
      nome: usuario.nome,
      ...this.gamificacao.resumoNivel(usuario.xpTotal),
      exerciciosConcluidos,
      totalExercicios,
      missoesConcluidas: missoes.filter((m) => m.status === 'concluida').length,
      totalMissoes: missoes.length,
      // Próxima missão para o botão "Continuar"
      proximaMissao: missoes.find((m) => m.status === 'disponivel') ?? null,
      trilhas: trilhas.map((t) => ({
        trilhaID: t.trilhaID,
        nome: t.nome,
        missoesConcluidas: t.missoes.filter(
          (m) => status.get(m.missaoID)?.status === 'concluida',
        ).length,
        totalMissoes: t.missoes.length,
      })),
    };
  }
}
