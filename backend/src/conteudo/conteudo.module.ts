import { Module } from '@nestjs/common';
import { ConteudoController } from './conteudo.controller.js';
import { ConteudoService } from './conteudo.service.js';

// Um módulo do NestJS junta as peças de uma parte do sistema:
// controllers (recebem as requisições) e providers/services (fazem o trabalho).
// Módulo de conteúdo: trilhas, teoria, missões e exercícios (RF06, RF13).
@Module({
  controllers: [ConteudoController],
  providers: [ConteudoService],
  // exports: deixa o módulo de submissões usar o ConteudoService (para checar se a missão está liberada)
  exports: [ConteudoService],
})
export class ConteudoModule {}
