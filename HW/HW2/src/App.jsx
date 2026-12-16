import { useCallback, useMemo, useState } from 'react';
import { evidenceTelemetry } from './data/evidenceTelemetry.js';
import { banTimelineEntries } from './data/banTimeline.js';
import { EvidencePanel } from './components/EvidencePanel.jsx';
import { AppealChatPanel } from './components/AppealChatPanel.jsx';
import { useWebMcpTools } from './webmcp/useWebMcpTools.js';

const INITIAL_MESSAGES = [
  {
    id: 'msg-seed-1',
    authorTag: 'CaseArchive',
    playerTag: 'Himass',
    clipId: 'CLIP-HIMASS-01',
    message:
      'Sept 23, 2026 audit opened. Compare server ban log timestamps against 60fps handcam POV before drafting an appeal.',
    createdAt: '2026-09-23T18:05:00.000Z',
    source: 'system',
  },
];

export default function App() {
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  const filteredTelemetry = useMemo(
    () =>
      selectedPlayer
        ? evidenceTelemetry.filter((item) => item.playerTag === selectedPlayer)
        : evidenceTelemetry,
    [selectedPlayer],
  );

  const filteredTimeline = useMemo(
    () =>
      selectedPlayer
        ? banTimelineEntries.filter((item) => item.playerTag === selectedPlayer)
        : banTimelineEntries,
    [selectedPlayer],
  );

  const clipIds = useMemo(
    () => evidenceTelemetry.map((item) => item.clipId),
    [],
  );

  const handleSubmitAppeal = useCallback((entry) => {
    setMessages((prev) => [
      ...prev,
      {
        ...entry,
        id: `msg-${Date.now()}-${prev.length + 1}`,
        createdAt: new Date().toISOString(),
      },
    ]);
  }, []);

  const { status: webMcpStatus, registeredTools } = useWebMcpTools({
    telemetryList: evidenceTelemetry,
    timelineList: banTimelineEntries,
    onDraftAppeal: handleSubmitAppeal,
  });

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="app-header__top">
          <h1>#JusticeForHimassTanVuu — Evidence &amp; Appeal Copilot</h1>
          <span className="pill" role="status" aria-live="polite">
            WebMCP:{' '}
            {webMcpStatus === 'registered'
              ? `${registeredTools.length} tools active`
              : webMcpStatus}
          </span>
        </div>
        <p className="app-subtitle">
          60fps handcam telemetry audit, server ban timeline comparison, and community appeal stream.
        </p>
      </header>

      <main className="workspace-grid">
        <EvidencePanel
          selectedPlayer={selectedPlayer}
          onSelectPlayer={setSelectedPlayer}
          telemetryList={filteredTelemetry}
          timelineList={filteredTimeline}
        />

        <AppealChatPanel
          messages={messages}
          clipIds={clipIds}
          onSubmitAppeal={handleSubmitAppeal}
        />
      </main>
    </div>
  );
}
