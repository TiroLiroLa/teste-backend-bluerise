const express = require('express');
const path = require('path');
const swaggerUi = require('swagger-ui-express');
const { swaggerDocument } = require('./config/swagger');
const authRoutes = require('./routes/auth.routes');
const healthRoutes = require('./routes/health.routes');
const privateRoutes = require('./routes/private.routes');

const app = express();

app.use(express.json());

app.use(express.static(path.join(process.cwd(), 'public')));
app.use(healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/private', privateRoutes);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

module.exports = app;
