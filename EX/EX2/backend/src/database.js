import mongoose from 'mongoose';

export function connectDatabase() {
  return mongoose.connect(
    process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lab05_ex2',
    { dbName: 'lab05_ex2', serverSelectionTimeoutMS: 5000 },
  );
}
