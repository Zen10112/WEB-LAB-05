import { ReelsFeed } from './components/ReelsFeed.jsx';
import { demoReels } from './data/demoReels.js';

export default function App() {
  return (
    <main>
      <ReelsFeed reels={demoReels} />
    </main>
  );
}
