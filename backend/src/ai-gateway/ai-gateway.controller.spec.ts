import { Test, TestingModule } from '@nestjs/testing';
import { AiGatewayController } from './ai-gateway.controller.js';
import { AiGatewayService } from './ai-gateway.service.js';

describe('AiGatewayController', () => {
  let controller: AiGatewayController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiGatewayController],
      providers: [
        {
          provide: AiGatewayService,
          useValue: {
            generateResponse: vi.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AiGatewayController>(AiGatewayController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});