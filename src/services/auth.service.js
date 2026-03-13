const bcrypt = require('bcrypt');
const env = require('../config/env');
const User = require('../models/user.model');
const {
  generateTokenPair,
  isRefreshTokenActive,
  persistSession,
  revokeAccessToken,
  revokeRefreshToken,
  verifyRefreshToken,
} = require('./token.service');

class AuthError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}

async function register({ email, password }) {
  const normalizedEmail = String(email || '').toLowerCase().trim();
  const plainPassword = String(password || '');

  if (!normalizedEmail || !plainPassword) {
    throw new AuthError('E-mail e senha sao obrigatorios.', 400);
  }

  const existingUser = await User.findOne({ email: normalizedEmail });
  if (existingUser) {
    throw new AuthError('E-mail ja cadastrado.', 409);
  }

  const passwordHash = await bcrypt.hash(plainPassword, env.bcryptSaltRounds);
  const user = await User.create({
    email: normalizedEmail,
    passwordHash,
  });

  return {
    id: String(user._id),
    email: user.email,
  };
}

async function login({ email, password }) {
  const normalizedEmail = String(email || '').toLowerCase().trim();
  const plainPassword = String(password || '');

  if (!normalizedEmail || !plainPassword) {
    throw new AuthError('E-mail e senha sao obrigatorios.', 400);
  }

  const user = await User.findOne({ email: normalizedEmail });
  if (!user) {
    throw new AuthError('Credenciais invalidas.', 401);
  }

  const isValidPassword = await bcrypt.compare(plainPassword, user.passwordHash);
  if (!isValidPassword) {
    throw new AuthError('Credenciais invalidas.', 401);
  }

  const tokenPair = generateTokenPair(user._id);
  await persistSession({
    ...tokenPair,
    userId: String(user._id),
  });

  return {
    user: {
      id: String(user._id),
      email: user.email,
    },
    ...tokenPair,
  };
}

async function refreshSession({ refreshToken, accessTokenToRevoke }) {
  if (!refreshToken) {
    throw new AuthError('Refresh token obrigatorio.', 400);
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (_error) {
    throw new AuthError('Refresh token invalido ou expirado.', 401);
  }

  const isActive = await isRefreshTokenActive(refreshToken);
  if (!isActive) {
    throw new AuthError('Refresh token revogado.', 401);
  }

  const userId = String(payload.sub);
  const nextPair = generateTokenPair(userId);

  await Promise.all([
    revokeRefreshToken(refreshToken),
    revokeAccessToken(accessTokenToRevoke),
  ]);

  await persistSession({
    ...nextPair,
    userId,
  });

  return nextPair;
}

async function logout({ accessToken, refreshToken }) {
  await Promise.all([
    revokeAccessToken(accessToken),
    revokeRefreshToken(refreshToken),
  ]);
}

module.exports = {
  AuthError,
  login,
  logout,
  refreshSession,
  register,
};
