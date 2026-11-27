import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';
import { CurvaNivel, CURVA_PADRAO, resumoNivel } from './nivel.js';

export type StatusMissao = 'bloqueada' | 'disponivel' | 'concluida';

export interface InfoMissao {
  missaoID: number;
  nome: string;
  trilhaID: number;
  ordem: number;
  status: StatusMissao;
  exerciciosConcluidos: number;
  totalExercicios: number;
  preRequisitos: { missaoID: number; nome: string }[];
}

// Regras de gamificação: nível e bloqueio de missões por pré-requisito.
@Injectable()
export class GamificacaoService {
  private readonly curva: CurvaNivel;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.curva = {
      base: Number(config.get('NIVEL_XP_BASE') ?? CURVA_PADRAO.base),
      expoente: Number(config.get('NIVEL_EXPOENTE') ?? CURVA_PADRAO.expoente),
    };
  }

  resumoNivel(xpTotal: number) {
    return resumoNivel(xpTotal, this.curva);
  }

  // Calcula o status de TODAS as missões para um usuário (RF09, T3.3).
  // Uma missão está:
  //  - "concluida" quando a % de exercícios feitos >= aproveitamentoMin da missão;
  //  - "disponivel" quando todos os pré-requisitos estão concluídos;
  //  - "bloqueada" quando falta algum pré-requisito.
  async statusDasMissoes(usuarioID: number): Promise<Map<number, InfoMissao>> {
    const [missoes, concluidos] = await Promise.all([
      this.prisma.missao.findMany({
        orderBy: [{ trilhaID: 'asc' }, { ordem: 'asc' }],
        include: {
          exercicios: { select: { exercicioID: true } },
          bloqueadaPor: {
            include: {
              prerequisito: { select: { missaoID: true, nome: true } },
            },
          },
        },
      }),
      this.prisma.exercicioConcluido.findMany({
        where: { usuarioID },
        select: { exercicioID: true },
      }),
    ]);

    const feitos = new Set(concluidos.map((c) => c.exercicioID));

    // 1º passo: quais missões já foram concluídas
    const concluida = new Map<number, boolean>();
    const contagem = new Map<number, number>();
    for (const m of missoes) {
      const qtd = m.exercicios.filter((e) => feitos.has(e.exercicioID)).length;
      contagem.set(m.missaoID, qtd);
      const total = m.exercicios.length;
      concluida.set(
        m.missaoID,
        total > 0 && (qtd / total) * 100 >= m.aproveitamentoMin,
      );
    }

    // 2º passo: status final, olhando os pré-requisitos
    const resultado = new Map<number, InfoMissao>();
    for (const m of missoes) {
      const preRequisitos = m.bloqueadaPor.map((p) => p.prerequisito);
      const liberada = preRequisitos.every((p) => concluida.get(p.missaoID));
      const status: StatusMissao = !liberada
        ? 'bloqueada'
        : concluida.get(m.missaoID)
          ? 'concluida'
          : 'disponivel';
      resultado.set(m.missaoID, {
        missaoID: m.missaoID,
        nome: m.nome,
        trilhaID: m.trilhaID,
        ordem: m.ordem,
        status,
        exerciciosConcluidos: contagem.get(m.missaoID) ?? 0,
        totalExercicios: m.exercicios.length,
        preRequisitos,
      });
    }
    return resultado;
  }
}
