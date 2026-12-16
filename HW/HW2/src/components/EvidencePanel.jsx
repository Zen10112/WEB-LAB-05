const PLAYER_FILTERS = [
  { value: '', label: 'All' },
  { value: 'Himass', label: 'Himass' },
  { value: 'TanVuu', label: 'TanVuu' },
];

export function EvidencePanel({
  selectedPlayer,
  onSelectPlayer,
  telemetryList,
  timelineList,
}) {
  return (
    <div className="evidence-column">
      <nav className="filter-bar" aria-label="Filter evidence by player">
        {PLAYER_FILTERS.map((option) => (
          <button
            key={option.label}
            type="button"
            className="btn btn--filter"
            aria-pressed={selectedPlayer === option.value}
            onClick={() => onSelectPlayer(option.value)}
          >
            {option.label}
          </button>
        ))}
      </nav>

      <section className="panel" aria-label="Evidence telemetry">
        <h2 className="panel-title">Evidence Telemetry (60fps Handcam POV)</h2>
        <ul className="card-list">
          {telemetryList.map((item) => (
            <li key={item.clipId} className="data-card">
              <div className="data-card__header">
                <strong>{item.clipId}</strong>
                <span className="pill">
                  {item.playerTag} · {item.tournamentStage}
                </span>
              </div>
              <dl className="metric-grid">
                <div>
                  <dt>FPS Stability</dt>
                  <dd>
                    {item.fps} fps ({item.fpsStabilityPct}%)
                  </dd>
                </div>
                <div>
                  <dt>Vertical Recoil</dt>
                  <dd>{item.verticalRecoilDeg}°</dd>
                </div>
                <div>
                  <dt>Desync Offset</dt>
                  <dd>+{item.desyncOffsetMs} ms</dd>
                </div>
                <div>
                  <dt>Weapon</dt>
                  <dd>{item.weapon}</dd>
                </div>
              </dl>
              <p className="data-card__note">{item.summary}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel" aria-label="Ban timeline comparison">
        <h2 className="panel-title">Ban Timeline Comparison (Sept 23, 2026)</h2>
        <div className="table-scroll">
          <table className="timeline-table">
            <thead>
              <tr>
                <th scope="col">Event</th>
                <th scope="col">Player</th>
                <th scope="col">Server Ban Log (UTC)</th>
                <th scope="col">Handcam POV (UTC)</th>
                <th scope="col">Delta</th>
                <th scope="col">Flag</th>
              </tr>
            </thead>
            <tbody>
              {timelineList.map((entry) => (
                <tr key={entry.eventId}>
                  <td>{entry.eventId}</td>
                  <td>{entry.playerTag}</td>
                  <td>
                    <code>{entry.serverBanLogUtc}</code>
                  </td>
                  <td>
                    <code>{entry.handcamPovUtc}</code>
                  </td>
                  <td>+{entry.deltaMs} ms</td>
                  <td>
                    <code>{entry.serverFlag}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
