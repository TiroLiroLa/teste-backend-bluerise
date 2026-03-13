# Blue Rise Auth API

API de autenticacao com Node.js, Express, MongoDB e Redis.

## Producao

- URL publica: https://bluerise-auth-api.onrender.com
- Swagger: https://bluerise-auth-api.onrender.com/api-docs

## Requisitos

- MongoDB e Redis rodando no WSL
- Node.js 20+

## Configuracao

1. Copie o ambiente:

```bash
cp .env.example .env
```

2. Instale dependencias:

```bash
npm install
```

3. Execute em desenvolvimento:

```bash
npm run dev
```

## Endpoints principais

- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/refresh
- POST /api/auth/logout
- GET /api/private/me
- GET /health
- GET /api-docs

## Testes

```bash
npm test
```

## Teste rapido em producao

Use o arquivo [api-tests.http](api-tests.http) no VS Code REST Client ou rode chamadas HTTP equivalentes para:

- GET /health
- POST /api/auth/register
- POST /api/auth/login
- GET /api/private/me

## Docker (apenas aplicacao Node.js)

MongoDB e Redis devem continuar nativos no WSL. Para a aplicacao:

```bash
docker build -t bluerise-auth .
docker run --rm -p 3000:3000 --env-file .env bluerise-auth
```

## Deploy gratuito sugerido

Render ou Railway para a API Node.js, apontando para MongoDB Atlas e Redis Cloud.
