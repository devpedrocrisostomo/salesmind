import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { prisma } from '../../shared/database/prisma';
import { ragService } from '../../services/rag.service';
import { NotFoundError, ForbiddenError } from '../../utils/errors';
import { KnowledgeType, UserRole } from '@prisma/client';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { logger } from '../../utils/logger';

const uploadDir = path.join(process.cwd(), 'uploads', 'knowledge');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

export const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
      cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
    },
  }),
  limits: { fileSize: parseInt(process.env.UPLOAD_MAX_FILE_SIZE || '10485760') },
  fileFilter: (req, file, cb) => {
    const allowed = ['.pdf', '.docx', '.doc', '.txt'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('Tipo de arquivo não suportado. Use PDF, DOCX ou TXT.'));
    }
  },
});

class KnowledgeService {
  private async assertAssistantAccess(
    assistantId: string,
    user: { role: UserRole; companyId: string | null },
  ) {
    const assistant = await prisma.assistant.findUnique({ where: { id: assistantId } });
    if (!assistant) throw new NotFoundError('Assistente não encontrado');
    if (user.role !== 'ADMIN' && user.companyId !== assistant.companyId) {
      throw new ForbiddenError();
    }
    return assistant;
  }

  async findAll(assistantId: string, user: { role: UserRole; companyId: string | null }) {
    await this.assertAssistantAccess(assistantId, user);
    return prisma.knowledgeBase.findMany({
      where: { assistantId, chunkIndex: 0 },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addText(
    assistantId: string,
    data: { title: string; content: string },
    user: { role: UserRole; companyId: string | null },
  ) {
    await this.assertAssistantAccess(assistantId, user);
    const kb = await prisma.knowledgeBase.create({
      data: { title: data.title, content: data.content, type: 'TEXT', assistantId, embedding: [] },
    });
    await ragService.indexContent(kb.id);
    return kb;
  }

  async addFAQ(
    assistantId: string,
    data: { title: string; question: string; answer: string },
    user: { role: UserRole; companyId: string | null },
  ) {
    await this.assertAssistantAccess(assistantId, user);
    const content = `P: ${data.question}\nR: ${data.answer}`;
    const kb = await prisma.knowledgeBase.create({
      data: { title: data.title, content, type: 'FAQ', assistantId, embedding: [] },
    });
    await ragService.indexContent(kb.id);
    return kb;
  }

  async addFromUrl(
    assistantId: string,
    data: { title: string; url: string },
    user: { role: UserRole; companyId: string | null },
  ) {
    await this.assertAssistantAccess(assistantId, user);

    const response = await axios.get(data.url, {
      headers: { 'User-Agent': 'Mozilla/5.0 SalesMind Bot' },
      timeout: 10000,
    });

    const $ = cheerio.load(response.data);
    $('script, style, nav, footer, header, aside').remove();
    const content = $('body').text().replace(/\s+/g, ' ').trim().slice(0, 10000);

    const kb = await prisma.knowledgeBase.create({
      data: {
        title: data.title,
        content,
        type: 'URL',
        sourceUrl: data.url,
        assistantId,
        embedding: [],
      },
    });
    await ragService.indexContent(kb.id);
    return kb;
  }

  async addFromFile(
    assistantId: string,
    file: Express.Multer.File,
    title: string,
    user: { role: UserRole; companyId: string | null },
  ) {
    await this.assertAssistantAccess(assistantId, user);

    let content = '';
    const ext = path.extname(file.originalname).toLowerCase();

    if (ext === '.pdf') {
      const buffer = fs.readFileSync(file.path);
      const parsed = await pdfParse(buffer);
      content = parsed.text;
    } else if (ext === '.docx' || ext === '.doc') {
      const result = await mammoth.extractRawText({ path: file.path });
      content = result.value;
    } else if (ext === '.txt') {
      content = fs.readFileSync(file.path, 'utf-8');
    }

    content = content.replace(/\s+/g, ' ').trim();

    const type: KnowledgeType = ext === '.pdf' ? 'PDF' : 'DOCX';

    const kb = await prisma.knowledgeBase.create({
      data: {
        title,
        content,
        type,
        fileName: file.originalname,
        fileSize: file.size,
        assistantId,
        embedding: [],
      },
    });

    await ragService.indexContent(kb.id);

    // Clean up uploaded file
    try { fs.unlinkSync(file.path); } catch (e) { logger.warn('Could not delete temp file'); }

    return kb;
  }

  async delete(
    id: string,
    user: { role: UserRole; companyId: string | null },
  ) {
    const kb = await prisma.knowledgeBase.findUnique({ where: { id }, include: { assistant: true } });
    if (!kb) throw new NotFoundError('Base de conhecimento não encontrada');
    if (user.role !== 'ADMIN' && user.companyId !== kb.assistant.companyId) {
      throw new ForbiddenError();
    }
    // Delete all chunks with same title
    await prisma.knowledgeBase.deleteMany({
      where: { assistantId: kb.assistantId, title: kb.title },
    });
  }
}

export const knowledgeService = new KnowledgeService();
