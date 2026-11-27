import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import type { UsuarioLogado } from './auth.guard.js';

// Estratégia do Passport (Atividade 2.3, "Passport e JWT"):
// lê o token do cabeçalho  Authorization: Bearer <token>, confere a assinatura e a validade.
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  // O que voltar daqui fica em req.user (e chega no controller pelo @UsuarioAtual()).
  validate(payload: { sub: number }): UsuarioLogado {
    return { usuarioID: payload.sub };
  }
}
