import dns from 'node:dns';
import mongoose from 'mongoose';

dns.setServers(['1.1.1.1', '8.8.8.8']);

export async function connectDB(dbName) {
  await mongoose.connect(process.env.MONGODB_URI, { dbName });
  console.log('MongoDB connected');
}