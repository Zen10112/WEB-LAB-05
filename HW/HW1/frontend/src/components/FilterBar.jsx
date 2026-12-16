const PLAYER_TAGS = [
  { value: '', label: 'All Players' },
  { value: 'Himass', label: 'Himass' },
  { value: 'TanVuu', label: 'TanVuu' },
];

export function FilterBar({
  playerTag,
  onPlayerTagChange,
  tournamentStage,
  onTournamentStageChange,
  stages,
}) {
  return (
    <nav className="filter-bar" aria-label="Filter evidence clips">
      <div className="filter-group" role="group" aria-label="Player tags">
        {PLAYER_TAGS.map((option) => (
          <button
            key={option.label}
            type="button"
            className="filter-btn"
            aria-pressed={playerTag === option.value}
            onClick={() => onPlayerTagChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>

      <div className="filter-group" role="group" aria-label="Tournament stages">
        <button
          type="button"
          className="filter-btn"
          aria-pressed={tournamentStage === ''}
          onClick={() => onTournamentStageChange('')}
        >
          All Stages
        </button>
        {stages.map((stage) => (
          <button
            key={stage}
            type="button"
            className="filter-btn"
            aria-pressed={tournamentStage === stage}
            onClick={() => onTournamentStageChange(stage)}
          >
            {stage}
          </button>
        ))}
      </div>
    </nav>
  );
}
