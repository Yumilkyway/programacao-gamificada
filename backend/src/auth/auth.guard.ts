import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthGuard as PassportAuthGuard } from '@nestjs/passport';

export interface UsuarioLogado {
  usuarioID: number;
}

// "Porteiro" das rotas protegidas: usa o Passport com a estratégia JWT (jwt.strategy.ts).
// Só deixa passar quem mandar um token válido no cabeçalho  Authorization: Bearer <token>
@Injectable()
export class AuthGuard extends PassportAuthGuard('jwt') {
  // Troca as mensagens padrão (em inglês) por mensagens simples em português.
  handleRequest<T>(erro: unknown, usuario: T, info: unknown): T {
    if (erro || !usuario) {
      const semToken =
        info instanceof Error && info.message === 'No auth token';
      throw new UnauthorizedException(
        semToken
          ? 'Faça login para continuar.'
          : 'Sua sessão expirou. Faça login de novo.',
      );
    }
    return usuario;
  }
}
