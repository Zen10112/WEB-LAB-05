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
