import { Router } from 'express';
import { authRouter } from '../modules/auth/auth.routes';
import { usersRouter } from '../modules/users/users.routes';
import { companiesRouter } from '../modules/companies/companies.routes';
import { assistantsRouter } from '../modules/assistants/assistants.routes';
import { knowledgeRouter } from '../modules/knowledge/knowledge.routes';
import { conversationsRouter } from '../modules/conversations/conversations.routes';
import { leadsRouter } from '../modules/leads/leads.routes';
import { plansRouter } from '../modules/plans/plans.routes';
import { automationsRouter } from '../modules/automations/automations.routes';
import { metricsRouter } from '../modules/metrics/metrics.routes';
import { webhooksRouter } from '../modules/webhooks/webhooks.routes';
import { notificationsRouter } from '../modules/notifications/notifications.routes';

export const router = Router();

router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/companies', companiesRouter);
router.use('/assistants', assistantsRouter);
router.use('/knowledge', knowledgeRouter);
router.use('/conversations', conversationsRouter);
router.use('/leads', leadsRouter);
router.use('/plans', plansRouter);
router.use('/automations', automationsRouter);
router.use('/metrics', metricsRouter);
router.use('/webhooks', webhooksRouter);
router.use('/notifications', notificationsRouter);
