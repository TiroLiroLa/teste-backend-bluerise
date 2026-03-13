const { Router } = require('express');
const { meController } = require('../controllers/private.controller');
const { authMiddleware } = require('../middlewares/auth.middleware');

const router = Router();

router.get('/me', authMiddleware, meController);

module.exports = router;
