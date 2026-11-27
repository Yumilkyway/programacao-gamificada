import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AuthModule } from './auth/auth.module.js';
import { ConteudoModule } from './conteudo/conteudo.module.js';
import { GamificacaoModule } from './gamificacao/gamificacao.module.js';
import { Judge0Module } from './judge0/judge0.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProgressoModule } from './progresso/progresso.module.js';
import { SubmissoesModule } from './submissoes/submissoes.module.js';
import { conexaoRedis } from './submissoes/submissoes.service.js';

// Módulo raiz: junta todos os módulos do sistema.
// Cada módulo é uma "caixinha" do diagrama de arquitetura (Atividade 2.2).
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // lê o arquivo .env
    // Fila de correção no Redis (BullMQ), como na Atividade 2.3
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: conexaoRedis(config),
      }),
    }),
    PrismaModule,
    AuthModule,
    GamificacaoModule,
    ConteudoModule,
    Judge0Module,
    SubmissoesModule,
    ProgressoModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
