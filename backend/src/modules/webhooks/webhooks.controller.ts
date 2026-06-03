import { Request, Response } from 'express';
import { conversationsService } from '../conversations/conversations.service';
import { logger } from '../../utils/logger';

export class WebhooksController {
  // Evolution API Webhook
  async evolutionWebhook(req: Request, res: Response) {
    const { event, instance, data } = req.body;
    logger.info(`Evolution webhook received: ${event}`);

    try {
      if (event === 'messages.upsert' && data?.messages?.[0]) {
        const msg = data.messages[0];
        if (msg.key?.fromMe) {
          res.status(200).json({ received: true });
          return;
        }

        const companyId = req.params.companyId;
        const content = msg.message?.conversation || msg.message?.extendedTextMessage?.text || '';
        const customerPhone = msg.key?.remoteJid?.replace('@s.whatsapp.net', '') || '';

        if (content && customerPhone) {
          await conversationsService.processIncoming({
            companyId,
            customerPhone,
            customerName: msg.pushName,
            content,
            externalId: msg.key?.id,
          });
        }
      }
    } catch (error) {
      logger.error('Webhook processing error:', error);
    }

    res.status(200).json({ received: true });
  }

  // Meta Cloud API Webhook - Verification
  metaVerify(req: Request, res: Response) {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.META_WEBHOOK_VERIFY_TOKEN) {
      res.status(200).send(challenge);
    } else {
      res.status(403).json({ error: 'Forbidden' });
    }
  }

  // Meta Cloud API Webhook - Messages
  async metaWebhook(req: Request, res: Response) {
    const body = req.body;
    logger.info('Meta webhook received');

    try {
      if (body.object === 'whatsapp_business_account') {
        for (const entry of body.entry || []) {
          for (const change of entry.changes || []) {
            if (change.field === 'messages') {
              const value = change.value;
              const messages = value.messages || [];
              const contacts = value.contacts || [];

              for (const msg of messages) {
                const customerPhone = msg.from;
                const contact = contacts.find((c: any) => c.wa_id === customerPhone);
                const customerName = contact?.profile?.name;
                const content = msg.text?.body || '';

                if (content) {
                  const companyId = req.params.companyId;
                  await conversationsService.processIncoming({
                    companyId,
                    customerPhone,
                    customerName,
                    content,
                    externalId: msg.id,
                  });
                }
              }
            }
          }
        }
      }
    } catch (error) {
      logger.error('Meta webhook processing error:', error);
    }

    res.status(200).json({ received: true });
  }
}

export const webhooksController = new WebhooksController();
