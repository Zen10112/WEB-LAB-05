import mongoose from 'mongoose';
import { connectDatabase } from './database.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { AppealSignature } from './models/AppealSignature.js';
import { caseStudyReels } from './data/caseReels.js';

export async function seedCaseStudyReels() {
  await EvidenceReel.init();
  await AppealSignature.init();

  let inserted = 0;
  for (const reel of caseStudyReels) {
    const result = await EvidenceReel.updateOne(
      { caseCode: reel.caseCode },
      { $setOnInsert: reel },
      { upsert: true },
    );
    if (result.upsertedCount > 0) {
      inserted += 1;
    }
  }

  return { totalSeedItems: caseStudyReels.length, inserted };
}

const isDirectRun =
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isDirectRun) {
  connectDatabase()
    .then(async () => {
      const summary = await seedCaseStudyReels();
      console.log(
        `Seeded lab05_hw1: ${summary.inserted} inserted, ${summary.totalSeedItems - summary.inserted} already present.`,
      );
      await mongoose.disconnect();
    })
    .catch(async (err) => {
      console.error('Failed to seed lab05_hw1:', err);
      await mongoose.disconnect().catch(() => {});
      process.exit(1);
    });
}
