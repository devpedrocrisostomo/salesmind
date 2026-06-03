import { Express } from 'express';
import swaggerJSDoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SalesMind API',
      version: '1.0.0',
      description: 'API do SaaS SalesMind para atendimento ao cliente no WhatsApp com IA',
    },
    servers: [
      {
        url: '/api/v1',
        description: 'Servidor Principal',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/modules/**/*.ts', './src/routes/*.ts'],
};

const swaggerSpec = swaggerJSDoc(options);

export function swaggerSetup(app: Express) {
  app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
}
