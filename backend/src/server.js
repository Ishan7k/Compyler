const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const express = require('express');
const cors = require('cors');
const { connectDatabase } = require('./config/db');
const authRouter = require('./routes/auth');
const quizRouter = require('./routes/quiz');
const apiRouter = require('./routes/api');

const app = express();
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map((o) => o.trim()).filter(Boolean)
  : null;

app.use(
  cors({
    origin: allowedOrigins && allowedOrigins.length > 0 ? allowedOrigins : '*',
  })
);
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.json({ ok: true, service: 'compyler-backend', health: '/api/health' });
});

app.use('/api/auth', authRouter);
app.use('/api/quiz', quizRouter);
app.use('/api', apiRouter);

const PORT = Number(process.env.PORT || 5000);

async function startServer() {
  await connectDatabase();
  return app.listen(PORT, () => {
    console.log(`Compyler backend listening on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
