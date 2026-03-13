const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { redisClient } = require('../config/redis');
const { durationToSeconds } = require('./time.service');

const ACCESS_PREFIX = 'session:access:';
const REFRESH_PREFIX = 'session:refresh:';

function signAccessToken(payload) {
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn,
  });
}

function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn,
  });
}

function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwtRefreshSecret);
}

async function persistSession({ accessToken, refreshToken, userId }) {
  const accessTtl = durationToSeconds(env.jwtAccessExpiresIn);
  const refreshTtl = durationToSeconds(env.jwtRefreshExpiresIn);

  await redisClient.set(`${ACCESS_PREFIX}${accessToken}`, userId, {
    EX: accessTtl,
  });

  await redisClient.set(`${REFRESH_PREFIX}${refreshToken}`, userId, {
    EX: refreshTtl,
  });
}

async function revokeAccessToken(accessToken) {
  if (!accessToken) return;
  await redisClient.del(`${ACCESS_PREFIX}${accessToken}`);
}

async function revokeRefreshToken(refreshToken) {
  if (!refreshToken) return;
  await redisClient.del(`${REFRESH_PREFIX}${refreshToken}`);
}

async function isAccessTokenActive(accessToken) {
  if (!accessToken) return false;
  const userId = await redisClient.get(`${ACCESS_PREFIX}${accessToken}`);
  return Boolean(userId);
}

async function isRefreshTokenActive(refreshToken) {
  if (!refreshToken) return false;
  const userId = await redisClient.get(`${REFRESH_PREFIX}${refreshToken}`);
  return Boolean(userId);
}

function generateTokenPair(userId) {
  const sessionId = crypto.randomUUID();
  const payload = { sub: String(userId), sid: sessionId };

  return {
    accessToken: signAccessToken(payload),
    refreshToken: signRefreshToken(payload),
  };
}

module.exports = {
  generateTokenPair,
  isAccessTokenActive,
  isRefreshTokenActive,
  persistSession,
  revokeAccessToken,
  revokeRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
