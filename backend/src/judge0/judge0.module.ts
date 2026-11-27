import { Global, Module } from '@nestjs/common';
import { Judge0Service } from './judge0.service.js';

// Módulo do Judge0: é o único lugar do sistema que conversa com o corretor (RF03).
// @Global: o Judge0Service pode ser usado em qualquer módulo sem importar este.
@Global()
@Module({
  providers: [Judge0Service],
  exports: [Judge0Service],
})
export class Judge0Module {}
