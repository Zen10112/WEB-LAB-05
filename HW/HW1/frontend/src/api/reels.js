const VOTER_STORAGE_KEY = 'hw1_voter_hash';
let fallbackVoterHash = '';

export function getOrCreateVoterHash() {
  try {
    const existing = window.localStorage.getItem(VOTER_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `voter-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VOTER_STORAGE_KEY, generated);
    return generated;
  } catch {
    if (!fallbackVoterHash) {
      fallbackVoterHash = `voter-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }
    return fallbackVoterHash;
  }
}

export async function fetchReels({ playerTag = '', tournamentStage = '', signal } = {}) {
  const params = new URLSearchParams();
  if (playerTag) params.set('playerTag', playerTag);
  if (tournamentStage) params.set('tournamentStage', tournamentStage);

  const query = params.toString();
  const url = query ? `/api/v2/reels?${query}` : '/api/v2/reels';

  const response = await fetch(url, { signal });
  if (!response.ok) {
    throw new Error(`Failed to load reels (HTTP ${response.status})`);
  }

  return response.json();
}

export async function endorseReel(reelId, voterHash) {
  const response = await fetch(`/api/v2/reels/${reelId}/endorse`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voterHash }),
  });

  if (response.status === 409) {
    return { status: 409, duplicate: true };
  }

  if (!response.ok) {
    let message = `Endorse failed (HTTP ${response.status})`;
    try {
      const payload = await response.json();
      if (payload?.error) message = payload.error;
    } catch {
      // Keep default HTTP error message
    }
    throw new Error(message);
  }

  const reel = await response.json();
  return { status: response.status, duplicate: false, reel };
}
