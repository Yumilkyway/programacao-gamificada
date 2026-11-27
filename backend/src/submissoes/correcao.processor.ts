import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import {
  FILA_CORRECAO,
  SubmissoesService,
  type TarefaCorrecao,
} from './submissoes.service.js';

// Worker da fila de correção (BullMQ). Pega os envios da fila, um de cada vez
// (até 5 ao mesmo tempo), e manda para o Judge0 corrigir.
@Processor(FILA_CORRECAO, { concurrency: 5 })
export class CorrecaoProcessor extends WorkerHost {
  constructor(private readonly submissoes: SubmissoesService) {
    super();
  }

  process(tarefa: Job<TarefaCorrecao>) {
    return this.submissoes.corrigir(tarefa.data);
  }
}
