import { ReelsFeed } from './components/ReelsFeed.jsx';
import { useEffect, useState } from 'react';

export default function App() {
  const [reels, setReels] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/v2/reels', { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load reels');
        const records = await response.json();
        if (!controller.signal.aborted) setReels(records);
      } catch (error) {
        if (!controller.signal.aborted) setError(error.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  return (
    <main>
      <h1 className="sr-only">Handcam POV demonstration reels for Himass and TanVuu</h1>
      {loading && <p role="status">Loading reels…</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && <ReelsFeed reels={reels} />}
    </main>
  );
}
