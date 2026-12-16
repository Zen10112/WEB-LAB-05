import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { endorseReel, fetchReels, getOrCreateVoterHash } from './api/reels.js';
import { FilterBar } from './components/FilterBar.jsx';
import { ReelsFeed } from './components/ReelsFeed.jsx';

const DEFAULT_STAGES = ['Group Stage', 'Playoffs', 'Grand Finals'];

export default function App() {
  const [reels, setReels] = useState([]);
  const [playerTag, setPlayerTag] = useState('');
  const [tournamentStage, setTournamentStage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [endorsedIds, setEndorsedIds] = useState(() => new Set());
  const [pendingIds, setPendingIds] = useState(() => new Set());
  const [endorseMessages, setEndorseMessages] = useState({});
  const pendingRef = useRef(new Set());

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

  const handleEndorse = useCallback(async (reelId) => {
    if (pendingRef.current.has(reelId)) return;
    pendingRef.current.add(reelId);

    setPendingIds((prev) => {
      const next = new Set(prev);
      next.add(reelId);
      return next;
    });
    setEndorseMessages((prev) => ({ ...prev, [reelId]: '' }));

    try {
      const voterHash = getOrCreateVoterHash();
      const result = await endorseReel(reelId, voterHash);

      if (result.duplicate) {
        setEndorsedIds((prev) => {
          const next = new Set(prev);
          next.add(reelId);
          return next;
        });
        setEndorseMessages((prev) => ({
          ...prev,
          [reelId]: 'Already endorsed (HTTP 409)',
        }));
        return;
      }

      if (result.reel) {
        setReels((prev) =>
          prev.map((item) =>
            item._id === reelId
              ? { ...item, endorsements: result.reel.endorsements }
              : item,
          ),
        );
      }

      setEndorsedIds((prev) => {
        const next = new Set(prev);
        next.add(reelId);
        return next;
      });
      setEndorseMessages((prev) => ({
        ...prev,
        [reelId]: 'Endorsement signed',
      }));
    } catch (err) {
      setEndorseMessages((prev) => ({
        ...prev,
        [reelId]: err?.message || 'Endorse request failed',
      }));
    } finally {
      pendingRef.current.delete(reelId);
      setPendingIds((prev) => {
        const next = new Set(prev);
        next.delete(reelId);
        return next;
      });
    }
  }, []);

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

      {filteredReels.length > 0 ? (
        <ReelsFeed
          reels={filteredReels}
          onEndorse={handleEndorse}
          endorsedIds={endorsedIds}
          pendingIds={pendingIds}
          endorseMessages={endorseMessages}
        />
      ) : null}
    </main>
  );
}
