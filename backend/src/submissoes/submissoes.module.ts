import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConteudoModule } from '../conteudo/conteudo.module.js';
import { CorrecaoProcessor } from './correcao.processor.js';
import { SubmissoesController } from './submissoes.controller.js';
import { FILA_CORRECAO, SubmissoesService } from './submissoes.service.js';

// Um módulo do NestJS junta as peças de uma parte do sistema:
// controllers (recebem as requisições) e providers/services (fazem o trabalho).
// Módulo de submissões: recebe o código, coloca na fila e corrige (RF03, RF04, RF11).
@Module({
  imports: [
    ConteudoModule,
    // registra a fila "correcao" no Redis (BullMQ)
    BullModule.registerQueue({ name: FILA_CORRECAO }),
  ],
  controllers: [SubmissoesController],
  // CorrecaoProcessor é o worker que tira os envios da fila e corrige
  providers: [SubmissoesService, CorrecaoProcessor],
})
export class SubmissoesModule {}
