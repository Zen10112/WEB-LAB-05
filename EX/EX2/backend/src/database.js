import mongoose from 'mongoose';

export function connectDatabase() {
  if (!process.env.MONGODB_URI) throw new Error('MONGODB_URI is required');
  return mongoose.connect(
    process.env.MONGODB_URI,
    { dbName: 'lab05_ex2', serverSelectionTimeoutMS: 5000 },
  );
}
