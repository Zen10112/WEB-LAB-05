import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import { connectDatabase } from './database.js';
import { demoReels } from './data/demoReels.js';
import { Reel } from './models/Reel.js';

export async function seedReels() {
  if (mongoose.connection.name !== 'lab05_ex1') {
    throw new Error('Seed requires the lab05_ex1 database');
  }

  for (const reel of demoReels) {
    await new Reel(reel).validate();
    await Reel.updateOne(
      { _id: reel._id },
      { $setOnInsert: reel },
      { upsert: true, runValidators: true },
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    await connectDatabase();
    await seedReels();
    console.log('EX1 demonstration seed complete in lab05_ex1');
  } catch (error) {
    console.error('EX1 seed failed', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
