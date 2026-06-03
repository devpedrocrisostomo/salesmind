import nodemailer from 'nodemailer';
import { logger } from '../utils/logger';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  private getBaseTemplate(content: string): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <style>
    body { font-family: Inter, -apple-system, sans-serif; background: #0f0f13; margin: 0; padding: 20px; }
    .container { max-width: 600px; margin: 0 auto; }
    .card { background: #1a1a2e; border: 1px solid #2a2a4a; border-radius: 16px; padding: 40px; }
    .logo { font-size: 24px; font-weight: 800; color: #6366f1; margin-bottom: 32px; }
    .logo span { color: #a5b4fc; }
    h1 { color: #e2e8f0; font-size: 24px; margin-bottom: 16px; }
    p { color: #94a3b8; line-height: 1.6; }
    .btn { display: inline-block; background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: 600; margin: 24px 0; }
    .footer { text-align: center; margin-top: 32px; color: #475569; font-size: 12px; }
    .divider { border: 1px solid #2a2a4a; margin: 24px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="card">
      <div class="logo">Sales<span>Mind</span></div>
      ${content}
    </div>
    <div class="footer">
      <p>© ${new Date().getFullYear()} SalesMind. Todos os direitos reservados.</p>
      <p>Você recebeu este email porque possui uma conta na plataforma SalesMind.</p>
    </div>
  </div>
</body>
</html>`;
  }

  async sendPasswordReset(email: string, name: string, resetUrl: string): Promise<void> {
    const content = `
      <h1>Redefinição de Senha</h1>
      <p>Olá, <strong style="color: #e2e8f0">${name}</strong>!</p>
      <p>Recebemos uma solicitação para redefinir a senha da sua conta SalesMind.</p>
      <p>Clique no botão abaixo para criar uma nova senha. Este link é válido por <strong style="color: #e2e8f0">1 hora</strong>.</p>
      <a href="${resetUrl}" class="btn">🔐 Redefinir Senha</a>
      <hr class="divider">
      <p style="font-size: 13px">Se você não solicitou a redefinição, ignore este email. Sua senha permanece inalterada.</p>
      <p style="font-size: 13px; word-break: break-all">Ou copie e cole este link: <a href="${resetUrl}" style="color: #6366f1">${resetUrl}</a></p>
    `;

    await this.send({
      to: email,
      subject: '🔐 Redefinição de Senha - SalesMind',
      html: this.getBaseTemplate(content),
    });
  }

  async sendWelcome(email: string, name: string): Promise<void> {
    const content = `
      <h1>Bem-vindo ao SalesMind! 🎉</h1>
      <p>Olá, <strong style="color: #e2e8f0">${name}</strong>!</p>
      <p>Sua conta foi criada com sucesso. Agora você pode criar assistentes IA personalizados para automatizar o atendimento da sua empresa via WhatsApp.</p>
      <a href="${process.env.FRONTEND_URL}/dashboard" class="btn">🚀 Acessar Plataforma</a>
      <hr class="divider">
      <p>Precisa de ajuda? Acesse nossa documentação ou entre em contato com o suporte.</p>
    `;

    await this.send({
      to: email,
      subject: '🎉 Bem-vindo ao SalesMind!',
      html: this.getBaseTemplate(content),
    });
  }

  async sendNewConversationAlert(
    email: string,
    name: string,
    customerName: string,
  ): Promise<void> {
    const content = `
      <h1>Nova Conversa 💬</h1>
      <p>Olá, <strong style="color: #e2e8f0">${name}</strong>!</p>
      <p>Uma nova conversa foi iniciada pelo cliente <strong style="color: #e2e8f0">${customerName}</strong> e aguarda atendimento.</p>
      <a href="${process.env.FRONTEND_URL}/conversations" class="btn">💬 Ver Conversa</a>
    `;

    await this.send({
      to: email,
      subject: `💬 Nova conversa de ${customerName} - SalesMind`,
      html: this.getBaseTemplate(content),
    });
  }

  private async send(options: { to: string; subject: string; html: string }): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: process.env.EMAIL_FROM || '"SalesMind" <noreply@salesmind.com.br>',
        ...options,
      });
      logger.info(`Email sent to ${options.to}: ${options.subject}`);
    } catch (error) {
      logger.error('Failed to send email:', error);
      throw error;
    }
  }
}

export const emailService = new EmailService();
