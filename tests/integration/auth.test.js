const request = require('supertest');

jest.mock('../../src/models/user.model', () => ({
  findOne: jest.fn(),
  create: jest.fn(),
}));

jest.mock('../../src/config/redis', () => {
  const storage = new Map();

  return {
    redisClient: {
      isOpen: true,
      set: jest.fn(async (key, value) => {
        storage.set(key, value);
      }),
      get: jest.fn(async (key) => storage.get(key) || null),
      del: jest.fn(async (key) => {
        storage.delete(key);
      }),
      __clear: () => storage.clear(),
    },
    connectRedis: jest.fn(),
  };
});

const app = require('../../src/app');
const User = require('../../src/models/user.model');
const { redisClient } = require('../../src/config/redis');

const users = [];
let userIdCounter = 1;

beforeEach(() => {
  users.length = 0;
  userIdCounter = 1;
  redisClient.__clear();

  User.findOne.mockImplementation(async ({ email }) => {
    return users.find((item) => item.email === email) || null;
  });

  User.create.mockImplementation(async ({ email, passwordHash }) => {
    const user = {
      _id: String(userIdCounter++),
      email,
      passwordHash,
    };

    users.push(user);
    return user;
  });
});

describe('Fluxo de autenticacao', () => {
  it('deve cadastrar novo usuario', async () => {
    const response = await request(app).post('/api/auth/register').send({
      email: 'usuario@teste.com',
      password: '12345678',
    });

    expect(response.status).toBe(201);
    expect(response.body.user.email).toBe('usuario@teste.com');
  });

  it('deve fazer login e acessar rota privada', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'acesso@teste.com',
      password: '12345678',
    });

    const loginResponse = await request(app).post('/api/auth/login').send({
      email: 'acesso@teste.com',
      password: '12345678',
    });

    expect(loginResponse.status).toBe(200);
    expect(loginResponse.body.accessToken).toBeTruthy();
    expect(loginResponse.body.refreshToken).toBeTruthy();

    const privateResponse = await request(app)
      .get('/api/private/me')
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`);

    expect(privateResponse.status).toBe(200);
    expect(privateResponse.body.userId).toBeTruthy();
  });

  it('deve renovar tokens com refresh token valido', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'refresh@teste.com',
      password: '12345678',
    });

    const loginResponse = await request(app).post('/api/auth/login').send({
      email: 'refresh@teste.com',
      password: '12345678',
    });

    const refreshResponse = await request(app)
      .post('/api/auth/refresh')
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`)
      .send({ refreshToken: loginResponse.body.refreshToken });

    expect(refreshResponse.status).toBe(200);
    expect(refreshResponse.body.accessToken).toBeTruthy();
    expect(refreshResponse.body.refreshToken).toBeTruthy();
    expect(refreshResponse.body.accessToken).not.toBe(loginResponse.body.accessToken);
  });

  it('deve invalidar sessao no logout', async () => {
    await request(app).post('/api/auth/register').send({
      email: 'logout@teste.com',
      password: '12345678',
    });

    const loginResponse = await request(app).post('/api/auth/login').send({
      email: 'logout@teste.com',
      password: '12345678',
    });

    const logoutResponse = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`)
      .send({ refreshToken: loginResponse.body.refreshToken });

    expect(logoutResponse.status).toBe(204);

    const privateResponse = await request(app)
      .get('/api/private/me')
      .set('Authorization', `Bearer ${loginResponse.body.accessToken}`);

    expect(privateResponse.status).toBe(401);
  });

  it('deve bloquear rota privada sem token', async () => {
    const response = await request(app).get('/api/private/me');

    expect(response.status).toBe(401);
  });
});
