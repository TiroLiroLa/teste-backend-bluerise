const request = require('supertest');
const app = require('../../src/app');

describe('GET /health', () => {
  it('deve retornar status 200 com payload padrao', async () => {
    const response = await request(app).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      status: 'ok',
      service: 'teste-backend-bluerise',
    });
  });
});
