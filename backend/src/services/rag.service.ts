import { prisma } from '../shared/database/prisma';
import { openAIService } from './openai.service';
import { logger } from '../utils/logger';

const CHUNK_SIZE = 500; // characters per chunk
const CHUNK_OVERLAP = 50;
const TOP_K = 5; // number of similar chunks to retrieve

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

function chunkText(text: string): string[] {
  const chunks: string[] = [];
  let start = 0;

  while (start < text.length) {
    const end = Math.min(start + CHUNK_SIZE, text.length);
    chunks.push(text.slice(start, end).trim());
    start += CHUNK_SIZE - CHUNK_OVERLAP;
  }

  return chunks.filter((c) => c.length > 20);
}

class RAGService {
  async indexContent(knowledgeBaseId: string): Promise<void> {
    const kb = await prisma.knowledgeBase.findUnique({
      where: { id: knowledgeBaseId },
    });

    if (!kb) throw new Error('Knowledge base not found');

    logger.info(`Indexing knowledge base: ${kb.title}`);

    const chunks = chunkText(kb.content);

    if (chunks.length === 0) {
      await prisma.knowledgeBase.update({
        where: { id: knowledgeBaseId },
        data: { isProcessed: true },
      });
      return;
    }

    // Generate embeddings for all chunks
    const embeddings = await openAIService.createEmbeddings(chunks);

    // Delete existing chunks for this KB entry (re-indexing)
    await prisma.knowledgeBase.deleteMany({
      where: {
        assistantId: kb.assistantId,
        title: kb.title,
        chunkIndex: { gt: 0 },
      },
    });

    // Update the first chunk with its embedding
    await prisma.knowledgeBase.update({
      where: { id: knowledgeBaseId },
      data: {
        content: chunks[0],
        embedding: embeddings[0],
        isProcessed: true,
        chunkIndex: 0,
      },
    });

    // Create additional chunks
    if (chunks.length > 1) {
      await prisma.knowledgeBase.createMany({
        data: chunks.slice(1).map((chunk, i) => ({
          title: kb.title,
          type: kb.type,
          content: chunk,
          embedding: embeddings[i + 1],
          assistantId: kb.assistantId,
          isProcessed: true,
          chunkIndex: i + 1,
          sourceUrl: kb.sourceUrl,
          fileName: kb.fileName,
        })),
      });
    }

    logger.info(`Indexed ${chunks.length} chunks for "${kb.title}"`);
  }

  async search(assistantId: string, query: string): Promise<string> {
    const queryEmbedding = await openAIService.createEmbedding(query);

    const knowledgeBases = await prisma.knowledgeBase.findMany({
      where: { assistantId, isProcessed: true },
      select: { content: true, embedding: true, title: true },
    });

    if (knowledgeBases.length === 0) return '';

    // Calculate cosine similarity for all chunks
    const scored = knowledgeBases
      .filter((kb) => kb.embedding && kb.embedding.length > 0)
      .map((kb) => ({
        content: kb.content,
        title: kb.title,
        similarity: cosineSimilarity(queryEmbedding, kb.embedding),
      }))
      .filter((item) => item.similarity > 0.3) // Minimum threshold
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, TOP_K);

    if (scored.length === 0) return '';

    const context = scored
      .map((item) => `[${item.title}]\n${item.content}`)
      .join('\n\n---\n\n');

    return context;
  }

  async generateResponse(options: {
    assistantId: string;
    userMessage: string;
    conversationHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
  }): Promise<{ content: string; tokensUsed: number; cost: number }> {
    const assistant = await prisma.assistant.findUnique({
      where: { id: options.assistantId },
    });

    if (!assistant) throw new Error('Assistant not found');

    // Retrieve relevant context
    const context = await this.search(options.assistantId, options.userMessage);

    // Build system prompt with context
    const systemPrompt = context
      ? `${assistant.prompt}\n\n=== BASE DE CONHECIMENTO ===\n${context}\n\nUse as informações acima para responder. Se não souber a resposta, diga que irá verificar e retornar.`
      : assistant.prompt;

    // Build messages array
    const messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [
      { role: 'system', content: systemPrompt },
      ...options.conversationHistory.slice(-10), // Last 10 messages for context
      { role: 'user', content: options.userMessage },
    ];

    return openAIService.chat({
      messages,
      model: assistant.model,
      temperature: assistant.temperature,
      maxTokens: assistant.maxTokens,
    });
  }
}

export const ragService = new RAGService();
