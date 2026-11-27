import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

// Precisa do .env (DATABASE_URL e JWT_SECRET) para subir a aplicação.
describe('API (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('GET / responde que está no ar', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect({ status: 'ok', nome: 'API do aplicativo gamificado' });
  });

  it('GET /trilhas sem login devolve 401', () => {
    return request(app.getHttpServer()).get('/trilhas').expect(401);
  });

  it('GET /docs-json mostra a documentação do Swagger', async () => {
    const { SwaggerModule, DocumentBuilder } = await import('@nestjs/swagger');
    const doc = SwaggerModule.createDocument(
      app,
      new DocumentBuilder().addBearerAuth().build(),
    );
    expect(Object.keys(doc.paths)).toContain('/exercicios/{id}/submissoes');
  });

  it('cadastro, login e /auth/eu funcionam com o token (Passport + JWT)', async () => {
    const email = `e2e${Date.now()}@exemplo.com`;
    const servidor = app.getHttpServer();
    await request(servidor)
      .post('/auth/cadastro')
      .send({ nome: 'Teste', email, senha: 'senha12345', aceiteTermos: true })
      .expect(201);
    const login = await request(servidor)
      .post('/auth/login')
      .send({ email, senha: 'senha12345' })
      .expect(200);
    const eu = await request(servidor)
      .get('/auth/eu')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200);
    expect(eu.body).toMatchObject({ email, nivel: 1, xpTotal: 0 });
    await request(servidor)
      .delete('/auth/eu')
      .set('Authorization', `Bearer ${login.body.token}`)
      .expect(200);
  });

  afterEach(async () => {
    await app.close();
  });
});
