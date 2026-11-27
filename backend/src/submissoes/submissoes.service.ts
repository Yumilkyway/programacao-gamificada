import { InjectQueue } from '@nestjs/bullmq';
import {
  Injectable,
  NotFoundException,
  OnModuleDestroy,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Queue, QueueEvents } from 'bullmq';
import { ConteudoService } from '../conteudo/conteudo.service.js';
import { Prisma } from '../generated/prisma/client.js';
import { GamificacaoService } from '../gamificacao/gamificacao.service.js';
import { Judge0Service } from '../judge0/judge0.service.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  classificarCaso,
  mensagemAmigavel,
  Resultado,
  resultadoGeral,
} from './correcao.js';

export const FILA_CORRECAO = 'correcao';

export interface TarefaCorrecao {
  usuarioID: number;
  exercicioID: number;
  codigo: string;
}

export type RespostaCorrecao = Awaited<
  ReturnType<SubmissoesService['corrigir']>
>;

@Injectable()
export class SubmissoesService implements OnModuleInit, OnModuleDestroy {
  private eventosDaFila!: QueueEvents;

  constructor(
    private readonly prisma: PrismaService,
    private readonly judge0: Judge0Service,
    private readonly conteudo: ConteudoService,
    private readonly gamificacao: GamificacaoService,
    private readonly config: ConfigService,
    @InjectQueue(FILA_CORRECAO) private readonly fila: Queue<TarefaCorrecao>,
  ) {}

  // QueueEvents avisa quando uma tarefa da fila terminou.
  async onModuleInit() {
    this.eventosDaFila = new QueueEvents(FILA_CORRECAO, {
      connection: conexaoRedis(this.config),
    });
    await this.eventosDaFila.waitUntilReady();
  }

  async onModuleDestroy() {
    await this.eventosDaFila?.close();
  }

  // Envio de código (RF03, RNF05, Atividade 2.3 seção 7):
  // 1) confere se o exercício existe e se a missão está liberada (responde 404/403 na hora)
  // 2) coloca o envio na fila do BullMQ (Redis). Se a turma inteira enviar junto, nada se perde
  // 3) espera o worker (correcao.processor.ts) corrigir e devolve o resultado para o front
  async enviar(
    usuarioID: number,
    exercicioID: number,
    codigo: string,
  ): Promise<RespostaCorrecao> {
    const exercicio = await this.prisma.exercicio.findUnique({
      where: { exercicioID },
    });
    if (!exercicio) throw new NotFoundException('Exercício não encontrado.');
    await this.conteudo.garantirLiberada(usuarioID, exercicio.missaoID);

    const tarefa = await this.fila.add(
      'corrigir',
      { usuarioID, exercicioID, codigo },
      { removeOnComplete: 100, removeOnFail: 100 },
    );
    try {
      return (await tarefa.waitUntilFinished(
        this.eventosDaFila,
        60000, // espera no máximo 60 segundos
      )) as RespostaCorrecao;
    } catch {
      throw new ServiceUnavailableException(
        'O corretor está fora do ar. Tente de novo em instantes.',
      );
    }
  }

  // Correção de verdade, feita pelo worker da fila (T2.2, T2.4, T2.7, T3.1, T3.6):
  // 1) roda o código no Judge0 com cada caso de teste
  // 2) salva a submissão
  // 3) se acertou pela primeira vez, dá o XP (uma vez só)
  async corrigir({ usuarioID, exercicioID, codigo }: TarefaCorrecao) {
    const exercicio = await this.prisma.exercicio.findUniqueOrThrow({
      where: { exercicioID },
      include: { casosTeste: { orderBy: { casoTesteID: 'asc' } } },
    });

    // 1) roda todos os casos ao mesmo tempo
    const execucoes = await Promise.all(
      exercicio.casosTeste.map((c) => this.judge0.executar(codigo, c.entrada)),
    );
    const resultados: Resultado[] = execucoes.map((ex, i) =>
      classificarCaso(ex, exercicio.casosTeste[i].saidaEsperada),
    );
    const aprovados = resultados.filter((r) => r === 'aceito').length;
    const resultado = resultadoGeral(resultados);
    const primeiroErro = execucoes.find((e) => e.stderr)?.stderr ?? '';

    // 2) salva a tentativa (RNF12)
    const submissao = await this.prisma.submissao.create({
      data: {
        usuarioID,
        exercicioID,
        codigo,
        resultado,
        casosAprovados: aprovados,
        totalCasos: resultados.length,
      },
    });

    // 3) XP, só se acertou
    const antes = await this.prisma.usuario.findUniqueOrThrow({
      where: { usuarioID },
    });
    let xpGanho = 0;
    let missoesDesbloqueadas: { missaoID: number; nome: string }[] = [];

    if (resultado === 'aceito') {
      const statusAntes = await this.gamificacao.statusDasMissoes(usuarioID);
      xpGanho = await this.darXp(
        usuarioID,
        exercicioID,
        exercicio.xpRecompensa,
      );
      if (xpGanho > 0) {
        const statusDepois = await this.gamificacao.statusDasMissoes(usuarioID);
        missoesDesbloqueadas = [...statusDepois.values()]
          .filter(
            (m) =>
              statusAntes.get(m.missaoID)?.status === 'bloqueada' &&
              m.status !== 'bloqueada',
          )
          .map(({ missaoID, nome }) => ({ missaoID, nome }));
      }
    }

    const nivelAntes = this.gamificacao.resumoNivel(antes.xpTotal).nivel;
    const nivel = this.gamificacao.resumoNivel(antes.xpTotal + xpGanho);

    return {
      submissaoID: submissao.submissaoID,
      resultado,
      mensagem: mensagemAmigavel(
        resultado,
        aprovados,
        resultados.length,
        primeiroErro,
      ),
      casosAprovados: aprovados,
      totalCasos: resultados.length,
      // Detalhe de cada caso. Dos casos ocultos a pessoa só vê se passou ou não.
      casos: exercicio.casosTeste.map((c, i) => ({
        numero: i + 1,
        aprovado: resultados[i] === 'aceito',
        oculto: c.oculto,
        ...(c.oculto
          ? {}
          : {
              entrada: c.entrada,
              saidaEsperada: c.saidaEsperada,
              suaSaida: execucoes[i].stdout,
              erro: execucoes[i].stderr || undefined,
            }),
      })),
      xpGanho,
      jaConcluidoAntes: resultado === 'aceito' && xpGanho === 0,
      subiuDeNivel: nivel.nivel > nivelAntes,
      ...nivel,
      missoesDesbloqueadas,
    };
  }

  // Dá o XP numa transação: ou salva tudo (exercício concluído + XP), ou nada (RNF12).
  // A chave primária (usuarioID, exercicioID) de ExercicioConcluido impede XP em dobro (T3.6).
  private async darXp(
    usuarioID: number,
    exercicioID: number,
    xp: number,
  ): Promise<number> {
    try {
      await this.prisma.$transaction([
        this.prisma.exercicioConcluido.create({
          data: { usuarioID, exercicioID, xpGanho: xp },
        }),
        this.prisma.usuario.update({
          where: { usuarioID },
          data: { xpTotal: { increment: xp } },
        }),
      ]);
      return xp;
    } catch (erro) {
      // P2002 = "já existe": a pessoa já tinha feito este exercício, então não ganha XP de novo.
      if (
        erro instanceof Prisma.PrismaClientKnownRequestError &&
        erro.code === 'P2002'
      )
        return 0;
      throw erro;
    }
  }

  async historico(usuarioID: number, exercicioID: number) {
    return this.prisma.submissao.findMany({
      where: { usuarioID, exercicioID },
      orderBy: { dataEnvio: 'desc' },
      take: 20,
      select: {
        submissaoID: true,
        codigo: true,
        resultado: true,
        casosAprovados: true,
        totalCasos: true,
        dataEnvio: true,
      },
    });
  }
}

// Endereço do Redis, lido do .env (REDIS_HOST e REDIS_PORT).
export function conexaoRedis(config: ConfigService) {
  return {
    host: config.get<string>('REDIS_HOST') ?? 'localhost',
    port: Number(config.get('REDIS_PORT') ?? 6379),
    password: config.get<string>('REDIS_PASSWORD') || undefined,
  };
}
