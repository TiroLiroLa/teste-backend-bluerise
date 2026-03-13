const { isAccessTokenActive, verifyAccessToken } = require('../services/token.service');

async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token de acesso ausente.' });
  }

  const accessToken = authHeader.replace('Bearer ', '');

  let payload;
  try {
    payload = verifyAccessToken(accessToken);
  } catch (_error) {
    return res.status(401).json({ message: 'Token invalido ou expirado.' });
  }

  const isActive = await isAccessTokenActive(accessToken);
  if (!isActive) {
    return res.status(401).json({ message: 'Sessao expirada ou encerrada.' });
  }

  req.auth = {
    userId: String(payload.sub),
    sessionId: payload.sid,
    accessToken,
  };

  return next();
}

module.exports = {
  authMiddleware,
};
