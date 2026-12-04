import { ThemeSync } from './components/ThemeSync.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { EvidenceDashboard } from './components/EvidenceDashboard.jsx';
import { sampleEvidence } from './data/sampleEvidence.js';

export default function App() {
  return (
    <main>
      <ThemeSync />
      <h1>Lab 5 EX0</h1>
      <ThemeToggle />
      <p>Demonstration data only. These sample items are fictional pagination fixtures.</p>
      <EvidenceDashboard clips={sampleEvidence} />
    </main>
  );
}
