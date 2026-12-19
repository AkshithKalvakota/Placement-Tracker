import express from 'express';
import companyRoutes from './routes/companyRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/companies', companyRoutes);

// Unknown routes: return 404 JSON instead of Express's default HTML
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Centralized error handler (mounted last)
app.use(errorHandler);

export default app;