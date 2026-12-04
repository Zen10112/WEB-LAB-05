import mongoose from 'mongoose';
import { app } from './app.js';

const port = Number(process.env.PORT || 3001);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/lab05_ex1';

try {
  await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
  app.listen(port, '127.0.0.1', () => {
    console.log(`EX1 backend listening at http://127.0.0.1:${port}`);
  });
} catch (error) {
  console.error('EX1 backend startup failed', error.message);
  process.exitCode = 1;
  await mongoose.disconnect();
}
