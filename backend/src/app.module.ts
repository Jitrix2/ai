import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AiGatewayModule } from './ai-gateway/ai-gateway.module.js';

@Module({
  imports: [AiGatewayModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
