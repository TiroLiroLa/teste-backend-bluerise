const app = require('./app');
const env = require('./config/env');
const { connectMongo } = require('./config/database');
const { connectRedis } = require('./config/redis');

async function startServer() {
  try {
    await Promise.all([connectMongo(), connectRedis()]);

    app.listen(env.port, () => {
      console.log(`[HTTP] servidor ativo na porta ${env.port}`);
    });
  } catch (error) {
    console.error('[BOOT] falha ao iniciar aplicacao:', error.message);
    process.exit(1);
  }
}

startServer();
