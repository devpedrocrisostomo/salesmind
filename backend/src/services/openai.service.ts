import OpenAI from 'openai';
import { logger } from '../utils/logger';

class OpenAIService {
  private client: OpenAI;

  constructor() {
    this.client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    });
  }

  async createEmbedding(text: string): Promise<number[]> {
    const response = await this.client.embeddings.create({
      model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
      input: text,
    });
    return response.data[0].embedding;
  }

  async createEmbeddings(texts: string[]): Promise<number[][]> {
    const response = await this.client.embeddings.create({
      model: process.env.OPENAI_EMBEDDING_MODEL || 'text-embedding-3-small',
      input: texts,
    });
    return response.data.map((d) => d.embedding);
  }

  async chat(options: {
    messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>;
    model?: string;
    temperature?: number;
    maxTokens?: number;
  }): Promise<{ content: string; tokensUsed: number; cost: number }> {
    const model = options.model || process.env.OPENAI_MODEL || 'gpt-4o-mini';

    const response = await this.client.chat.completions.create({
      model,
      messages: options.messages,
      temperature: options.temperature ?? 0.7,
      max_tokens: options.maxTokens ?? 1000,
    });

    const content = response.choices[0].message.content || '';
    const tokensUsed = response.usage?.total_tokens || 0;

    // Approximate cost calculation (gpt-4o-mini pricing)
    const inputCost = (response.usage?.prompt_tokens || 0) * 0.00000015;
    const outputCost = (response.usage?.completion_tokens || 0) * 0.0000006;
    const cost = inputCost + outputCost;

    return { content, tokensUsed, cost };
  }

  async moderateContent(text: string): Promise<boolean> {
    try {
      const response = await this.client.moderations.create({ input: text });
      return response.results[0].flagged;
    } catch (error) {
      logger.error('Moderation check failed:', error);
      return false;
    }
  }
}

export const openAIService = new OpenAIService();
