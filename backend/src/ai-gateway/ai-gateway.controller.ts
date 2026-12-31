
import { Body, Controller, Post } from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service.js';
import { ChatRequestDto } from './dto/chat-request.dto.js';

@Controller('ai-gateway')
export class AiGatewayController {
  constructor(private readonly aiGatewayService: AiGatewayService) {}

  @Post('chat')
  async chat(@Body() body: ChatRequestDto) {
    const history = body.history ?? [];

    const reply = await this.aiGatewayService.generateResponse(
      body.message.trim(),
      history,
    );

    return {
      model: 'qwen3.5:4b',
      reply,
    };
  }
}
