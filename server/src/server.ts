import express from 'express';
import destinationsRouter from './routes/destinations.js';
import tripsRouter from './routes/trips.js';
import tripTasksRouter from './routes/tripTasks.js';
import expensesRouter from './routes/expenses.js';
import 'dotenv/config';
import cors from 'cors';

const app= express();
const PORT = Number(process.env.PORT) || 3000;

const allowedOrigins = (
  process.env.CORS_ORIGINS || 'http://localhost:5173'
).split(',').map(origin => origin.trim());

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Origin not allowed by CORS'));
    }
  }
}));

app.use(express.json());

app.use((req, res, next) => {
  console.log(req.method, req.path);
  next();
});

app.get('/', (req, res) => {
    res.json({ message: 'Welcome to jennly- Your next adventure awaits!' });
});

app.use('/destinations', destinationsRouter);
app.use('/trips', tripsRouter);
app.use('/trip-tasks', tripTasksRouter);
app.use('/expenses', expensesRouter);

app.use((req, res) => {
    // temp --> console.log('404 HANDLER REACHED:', req.originalUrl);
  res.status(404).json({
     error: 'Route not found.'
  });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error(err);

  if (err instanceof SyntaxError && 'status' in err && err.status === 400) {
    res.status(400).json({
      error: 'Invalid JSON body.'
    });
    return;
  }

  res.status(500).json({
    error: 'Internal server error.'
  });
});

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`Jennly API is running on http://localhost:${PORT}`);
  });
}

export default app;