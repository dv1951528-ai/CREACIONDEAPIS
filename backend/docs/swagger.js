const swaggerJSDoc = require('swagger-jsdoc');

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'APIHUB - Documentación Oficial',
    version: '2.0.0',
    description: 'Documentación de las 7 APIs construidas: Autenticación, Usuarios, Tareas, Productos/Ventas, Pagos, Clima e Inteligencia Artificial.',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Servidor Local de Desarrollo',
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
};

const options = {
  swaggerDefinition,
  apis: ['./backend/routes/*.js'], // Documentaremos directamente en las rutas
};

const swaggerSpec = swaggerJSDoc(options);

module.exports = swaggerSpec;
