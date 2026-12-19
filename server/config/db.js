import dns from 'node:dns';
import mongoose from 'mongoose';

// Some networks can't look up Atlas addresses, so use public DNS servers.
dns.setServers(['1.1.1.1', '8.8.8.8']);

export async function connectDB(dbName) {
  await mongoose.connect(process.env.MONGODB_URI, { dbName });
  console.log('MongoDB connected');
}