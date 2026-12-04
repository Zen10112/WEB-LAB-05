import { useContext } from 'react';
import { AppDispatchContext, AppStateContext } from '../context/AppProvider.jsx';
import { sampleEvidence } from '../data/sampleEvidence.js';
import { EvidenceDashboard } from './EvidenceDashboard.jsx';
import { ThemeToggle } from './ThemeToggle.jsx';

const sections = [
  { id: 'reels', label: 'Reels' },
  { id: 'documents', label: 'Documents' },
];

export function DashboardLayout() {
  const { activeTab } = useContext(AppStateContext);
  const dispatch = useContext(AppDispatchContext);
  const selectedSection = sections.find(section => section.id === activeTab);
  const clips = sampleEvidence.filter(clip => clip.kind === activeTab);

  return (
    <main>
      <header className="dashboard-header">
        <div>
          <h1>#JusticeForHimassTanVuu</h1>
          <p>Technical evidence archive for Himass &amp; TanVuu</p>
        </div>
        <ThemeToggle />
      </header>
      <p className="demo-notice">
        Demonstration data only. All archive records are fictional examples for this lab.
      </p>
      <nav className="archive-navigation" aria-label="Archive sections">
        {sections.map(section => (
          <button
            key={section.id}
            type="button"
            aria-pressed={activeTab === section.id}
            onClick={() => dispatch({ type: 'SET_ACTIVE_TAB', activeTab: section.id })}
          >
            {section.label}
          </button>
        ))}
      </nav>
      <EvidenceDashboard
        key={activeTab}
        clips={clips}
        heading={selectedSection?.label ?? 'Evidence samples'}
      />
    </main>
  );
}
