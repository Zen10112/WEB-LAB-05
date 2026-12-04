import { ReelsFeed } from './components/ReelsFeed.jsx';
import { demoReels } from './data/demoReels.js';

export default function App() {
  return (
    <main>
      <h1 className="sr-only">Handcam POV demonstration reels for Himass and TanVuu</h1>
      <ReelsFeed reels={demoReels} />
    </main>
  );
}
