import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Libera o front (Vite roda em http://localhost:5173) para chamar a API.
  // FRONTEND_URL aceita vários endereços separados por vírgula.
  app.enableCors({
    origin: (process.env.FRONTEND_URL ?? 'http://localhost:5173')
      .split(',')
      .map((url) => url.trim()),
  });

  // Confere o corpo das requisições usando as regras dos DTOs (pasta */dto).
  // whitelist: ignora campos que não estão no DTO.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  // Swagger (Atividade 2.3): documentação automática de todas as rotas, em /docs.
  // É o "combinado" entre o front e o back.
  const configSwagger = new DocumentBuilder()
    .setTitle('API do aplicativo gamificado')
    .setDescription(
      'Ensino de lógica de programação com gamificação. Faça login, copie o token e clique em "Authorize".',
    )
    .setVersion('0.4.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup(
    'docs',
    app,
    SwaggerModule.createDocument(app, configSwagger),
  );

  const porta = process.env.PORT ?? 3000;
  await app.listen(porta);
  console.log(`API rodando em http://localhost:${porta}`);
  console.log(`Documentação (Swagger) em http://localhost:${porta}/docs`);
}
await bootstrap();
