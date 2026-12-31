
import { Injectable, InternalServerErrorException } from '@nestjs/common';

@Injectable()
export class AiGatewayService {
  private readonly ollamaUrl = 'http://localhost:11434';
  private readonly model = 'qwen3.5:4b';

  async generateResponse(
  message: string,
  history: { role: 'user' | 'assistant'; content: string }[] = [],
): Promise<string> {
    try {
      const response = await fetch(`${this.ollamaUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: this.model,
          messages: [
  {
    role: 'system',
    content:
      'Ты AI-персонаж приложения AI Characters. Всегда отвечай на русском языке. Строго следуй просьбе пользователя. Отвечай кратко и по существу. Не переходи на другие языки без явной просьбы. Не добавляй посторонние темы.',
  },
  ...history,
  {
    role: 'user',
    content: message,
  },
],
         think: false,
stream: false,
options: {
  temperature: 0.7,
  num_predict: 200,
},
        }),
      });

      if (!response.ok) {
        throw new Error(`Ollama returned status ${response.status}`);
      }

      const data = await response.json();

      return data.message.content;
    } catch (error) {
      console.error('AI Gateway error:', error);
      throw new InternalServerErrorException(
        'Не удалось получить ответ от AI-модели',
      );
    }
  }
}
