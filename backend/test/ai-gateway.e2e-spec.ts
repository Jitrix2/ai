
import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { AiGatewayService } from './../src/ai-gateway/ai-gateway.service.js';

describe('AiGatewayController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(AiGatewayService)
      .useValue({
        generateResponse: vi.fn().mockResolvedValue('Тестовый ответ'),
      })
      .compile();

    app = moduleFixture.createNestApplication();

    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('should reject an empty message', async () => {
    await request(app.getHttpServer())
      .post('/ai-gateway/chat')
      .send({ message: '   ' })
      .expect(400);
  });

  it('should reject a missing message', async () => {
    await request(app.getHttpServer())
      .post('/ai-gateway/chat')
      .send({})
      .expect(400);
  });

  it('should reject an invalid history role', async () => {
    await request(app.getHttpServer())
      .post('/ai-gateway/chat')
      .send({
        message: 'Привет',
        history: [{ role: 'system', content: 'Тест' }],
      })
      .expect(400);
  });

  it('should reject more than 30 history messages', async () => {
    const history = Array.from({ length: 31 }, () => ({
      role: 'user',
      content: 'Тест',
    }));

    await request(app.getHttpServer())
      .post('/ai-gateway/chat')
      .send({ message: 'Привет', history })
      .expect(400);
  });

  it('should reject a message longer than 4000 characters', async () => {
    await request(app.getHttpServer())
      .post('/ai-gateway/chat')
      .send({ message: 'А'.repeat(4001) })
      .expect(400);
  });

  it('should reject unknown fields', async () => {
    await request(app.getHttpServer())
      .post('/ai-gateway/chat')
      .send({
        message: 'Привет',
        unknownField: 'Тест',
      })
      .expect(400);
  });

  it('should accept a valid request', async () => {
    await request(app.getHttpServer())
      .post('/ai-gateway/chat')
      .send({
        message: 'Привет',
        history: [{ role: 'user', content: 'Привет!' }],
      })
      .expect(201)
      .expect({
        model: 'qwen3.5:4b',
        reply: 'Тестовый ответ',
      });
  });
});
