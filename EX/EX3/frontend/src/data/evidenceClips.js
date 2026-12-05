// Illustrative teaching fixtures only. These are not real evidence or measurements.
export const evidenceClips = Object.freeze([
  Object.freeze({ _id: 'demo-himass-fps', player: 'Himass', kind: 'fps-telemetry', title: 'Demo FPS telemetry', fps: 144, illustrative: true }),
  Object.freeze({ _id: 'demo-himass-handcam', player: 'Himass', kind: 'handcam', title: 'Demo handcam clip metadata', illustrative: true }),
  Object.freeze({ _id: 'demo-tanvuu-fps', player: 'TanVuu', kind: 'fps-telemetry', title: 'Demo FPS telemetry', fps: 120, illustrative: true }),
  Object.freeze({ _id: 'demo-tanvuu-handcam', player: 'TanVuu', kind: 'handcam', title: 'Demo handcam clip metadata', illustrative: true }),
]);

export function queryEvidenceClips(clips, player) {
  if (typeof player !== 'string' || !player.trim() || player.trim().length > 80) {
    throw new TypeError('player must be a non-empty string of at most 80 characters');
  }
  const name = player.trim().toLowerCase();
  return clips.filter(clip => clip.player.toLowerCase() === name).map(clip => ({ ...clip }));
}
