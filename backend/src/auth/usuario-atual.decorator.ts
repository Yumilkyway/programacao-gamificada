import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UsuarioLogado } from './auth.guard.js';

// Permite escrever  @UsuarioAtual() usuario  no controller para saber quem está logado.
// O Passport guarda a pessoa logada em req.user.
export const UsuarioAtual = createParamDecorator(
  (_dado: unknown, context: ExecutionContext): UsuarioLogado =>
    context.switchToHttp().getRequest().user,
);
