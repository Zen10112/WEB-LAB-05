import { useEffect, useMemo, useState } from 'react';
import { fetchReels } from './api/reels.js';
import { FilterBar } from './components/FilterBar.jsx';
import { ReelsFeed } from './components/ReelsFeed.jsx';

const DEFAULT_STAGES = ['Group Stage', 'Playoffs', 'Grand Finals'];

export default function App() {
  const [reels, setReels] = useState([]);
  const [playerTag, setPlayerTag] = useState('');
  const [tournamentStage, setTournamentStage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');

    fetchReels({ playerTag, tournamentStage, signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) {
          setReels(Array.isArray(data) ? data : []);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) {
          return;
        }
        setError(err?.message || 'Unable to load evidence reels');
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [playerTag, tournamentStage]);

  const stages = useMemo(() => {
    const unique = new Set(DEFAULT_STAGES);
    for (const reel of reels) {
      if (reel.tournamentStage) unique.add(reel.tournamentStage);
    }
    return Array.from(unique);
  }, [reels]);

  const filteredReels = useMemo(
    () =>
      reels.filter(
        (reel) =>
          (!playerTag || reel.playerTag === playerTag) &&
          (!tournamentStage || reel.tournamentStage === tournamentStage),
      ),
    [reels, playerTag, tournamentStage],
  );

  return (
    <main className="app-shell">
      <FilterBar
        playerTag={playerTag}
        onPlayerTagChange={setPlayerTag}
        tournamentStage={tournamentStage}
        onTournamentStageChange={setTournamentStage}
        stages={stages}
      />

      {error ? (
        <p className="feed-status feed-status--error" role="alert">
          {error}
        </p>
      ) : null}

      {!error && loading && filteredReels.length === 0 ? (
        <p className="feed-status" role="status">
          Loading telemetry evidence reels...
        </p>
      ) : null}

      {!error && !loading && filteredReels.length === 0 ? (
        <p className="feed-status" role="status">
          No evidence reels match the selected filters.
        </p>
      ) : null}

      {filteredReels.length > 0 ? <ReelsFeed reels={filteredReels} /> : null}
    </main>
  );
}
