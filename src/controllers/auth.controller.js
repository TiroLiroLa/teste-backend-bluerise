const { AuthError, login, logout, refreshSession, register } = require('../services/auth.service');

async function registerController(req, res) {
  try {
    const user = await register(req.body);
    return res.status(201).json({ user });
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return res.status(500).json({ message: 'Erro interno no cadastro.' });
  }
}

async function loginController(req, res) {
  try {
    const result = await login(req.body);
    return res.status(200).json(result);
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return res.status(500).json({ message: 'Erro interno no login.' });
  }
}

async function refreshController(req, res) {
  try {
    const refreshToken = req.body?.refreshToken;
    const accessToken = req.headers.authorization?.replace('Bearer ', '');

    const tokens = await refreshSession({
      refreshToken,
      accessTokenToRevoke: accessToken,
    });

    return res.status(200).json(tokens);
  } catch (error) {
    if (error instanceof AuthError) {
      return res.status(error.statusCode).json({ message: error.message });
    }

    return res.status(500).json({ message: 'Erro interno no refresh.' });
  }
}

async function logoutController(req, res) {
  try {
    const accessToken = req.headers.authorization?.replace('Bearer ', '');
    const refreshToken = req.body?.refreshToken;

    await logout({
      accessToken,
      refreshToken,
    });

    return res.status(204).send();
  } catch (_error) {
    return res.status(500).json({ message: 'Erro interno no logout.' });
  }
}

module.exports = {
  loginController,
  logoutController,
  refreshController,
  registerController,
};
