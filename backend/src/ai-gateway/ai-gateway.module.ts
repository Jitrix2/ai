import { Module } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service.js';
import { AiGatewayController } from './ai-gateway.controller.js';

@Module({
  providers: [AiGatewayService],
  controllers: [AiGatewayController]
})
export class AiGatewayModule {}
