import mongoose from 'mongoose';

const DEFAULT_URI = 'mongodb://127.0.0.1:27017/lab05_hw3';

export function connectDatabase(uri = process.env.MONGODB_URI || DEFAULT_URI) {
  return mongoose.connect(uri, {
    dbName: 'lab05_hw3',
    serverSelectionTimeoutMS: 5000,
  });
}
