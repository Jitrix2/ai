
import {
  Body,
  Controller,
  Post,
  BadRequestException,
} from '@nestjs/common';
import { AiGatewayService } from './ai-gateway.service.js';

type ChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

@Controller('ai-gateway')
export class AiGatewayController {
  constructor(private readonly aiGatewayService: AiGatewayService) {}

  @Post('chat')
  async chat(
    @Body()
    body: {
      message?: string;
      history?: ChatMessage[];
    },
  ) {
    if (
      typeof body.message !== 'string' ||
      body.message.trim().length === 0
    ) {
      throw new BadRequestException('Поле message обязательно');
    }

    const history = body.history ?? [];

    if (
      !Array.isArray(history) ||
      history.length > 30 ||
      history.some(
        (item) =>
          !item ||
          !['user', 'assistant'].includes(item.role) ||
          typeof item.content !== 'string' ||
          item.content.trim().length === 0,
      )
    ) {
      throw new BadRequestException('Некорректная история диалога');
    }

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
