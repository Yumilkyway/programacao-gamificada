import { Global, Module } from '@nestjs/common';
import { GamificacaoService } from './gamificacao.service.js';

// Módulo de gamificação: curva de nível (RF18) e bloqueio por pré-requisito (RF09).
// @Global: o GamificacaoService pode ser usado em qualquer módulo sem importar este.
@Global()
@Module({
  providers: [GamificacaoService],
  exports: [GamificacaoService],
})
export class GamificacaoModule {}
