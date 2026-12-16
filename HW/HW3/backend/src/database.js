import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/lab05_hw3';

export function connectDatabase(uri = process.env.MONGODB_URI || DEFAULT_URI) {
  const dbName = process.env.MONGODB_DB_NAME || 'lab05_hw3';
  return mongoose.connect(uri, {
    dbName,
    serverSelectionTimeoutMS: 5000,
  });
}
