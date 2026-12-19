import express from 'express';
import { connectDB } from './config/db.js';
import companyRoutes from './routes/companyRoutes.js';

const app = express();
const PORT = 5000;

app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/companies', companyRoutes);

await connectDB();
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
