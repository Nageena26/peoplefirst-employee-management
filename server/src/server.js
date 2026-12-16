
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';

import { connectDB } from './config/db.js';
import auth from './routes/auth.js';
import employees from './routes/employees.js';
import admin from './routes/admin.js';

const app = express();

app.use(helmet());

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json({ limit: '20kb' }));

app.use(
  '/api/auth',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.get('/api/health', (_q, s) => {
  s.json({ status: 'ok', service: 'PeopleFirst API' });
});

app.use('/api/auth', auth);
app.use('/api/employees', employees);
app.use('/api/admin', admin);

app.use((_q, s) => {
  s.status(404).json({ message: 'API route not found.' });
});

app.use((e, _q, s, _n) => {
  console.error(e);

  if (e.code === 11000) {
    return s.status(409).json({
      message: 'A record with that email or employee ID already exists.'
    });
  }

  if (e.name === 'ValidationError') {
    return s.status(400).json({
      message: Object.values(e.errors).map(x => x.message).join(' ')
    });
  }

  if (e.name === 'CastError') {
    return s.status(400).json({
      message: 'Invalid record ID.'
    });
  }

  s.status(500).json({
    message: process.env.NODE_ENV === 'production'
      ? 'Something went wrong.'
      : e.message
  });
});

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`PeopleFirst API listening at http://localhost:${port}`);
    });
  })
  .catch(e => {
    console.error('Database connection failed:', e.message);
    process.exit(1);
  });
