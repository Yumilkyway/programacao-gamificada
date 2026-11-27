import { Module } from '@nestjs/common';
import { ProgressoController } from './progresso.controller.js';
import { ProgressoService } from './progresso.service.js';

// Um módulo do NestJS junta as peças de uma parte do sistema:
// controllers (recebem as requisições) e providers/services (fazem o trabalho).
// Módulo de progresso: dados do painel do estudante (RF07).
@Module({
  controllers: [ProgressoController],
  providers: [ProgressoService],
})
export class ProgressoModule {}
