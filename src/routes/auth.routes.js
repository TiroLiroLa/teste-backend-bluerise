const { Router } = require('express');
const {
  loginController,
  logoutController,
  refreshController,
  registerController,
} = require('../controllers/auth.controller');
const { authLimiter } = require('../middlewares/rate-limit.middleware');

const router = Router();

router.post('/register', authLimiter, registerController);
router.post('/login', authLimiter, loginController);
router.post('/refresh', refreshController);
router.post('/logout', logoutController);

module.exports = router;
