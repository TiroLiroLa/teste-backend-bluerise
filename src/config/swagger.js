const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Blue Rise Auth API',
    version: '1.0.0',
    description: 'API de autenticacao com login, cadastro, refresh e rotas privadas.',
  },
  servers: [{ url: '/' }],
  tags: [
    { name: 'Health' },
    { name: 'Auth' },
    { name: 'Private' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Healthcheck da API',
        responses: {
          200: {
            description: 'Servico operacional',
          },
        },
      },
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Cadastro de usuario',
      },
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login com e-mail e senha',
      },
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Renova par de tokens via refresh token',
      },
    },
    '/api/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Encerra sessao removendo tokens do Redis',
      },
    },
    '/api/private/me': {
      get: {
        tags: ['Private'],
        summary: 'Rota privada protegida por token de acesso',
      },
    },
  },
};

module.exports = {
  swaggerDocument,
};
