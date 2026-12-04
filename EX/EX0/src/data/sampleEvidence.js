export const sampleEvidence = [
  ...Array.from({ length: 13 }, (_, index) => ({
    _id: `demo-reel-${index + 1}`,
    kind: 'reels',
    title: `Demonstration reel ${index + 1}`,
  })),
  ...Array.from({ length: 7 }, (_, index) => ({
    _id: `demo-document-${index + 1}`,
    kind: 'documents',
    title: `Demonstration document ${index + 1}`,
  })),
];
