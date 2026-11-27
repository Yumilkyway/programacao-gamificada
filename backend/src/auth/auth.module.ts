import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { JwtStrategy } from './jwt.strategy.js';

@Global() // o AuthGuard pode ser usado em qualquer módulo
@Module({
  imports: [
    PassportModule, // Passport: biblioteca de login usada pelo AuthGuard
    // JwtModule: cria e confere os tokens. A frase secreta vem do .env (JWT_SECRET).
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
        signOptions: { expiresIn: '7d' }, // o login vale por 7 dias
      }),
    }),
  ],
  controllers: [AuthController],
  // JwtStrategy: ensina o Passport a ler e validar o token JWT
  providers: [AuthService, AuthGuard, JwtStrategy],
  exports: [AuthGuard],
})
export class AuthModule {}
