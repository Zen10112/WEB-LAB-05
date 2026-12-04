import { useState } from 'react';

export function AudioMarquee({ text }) {
  const [paused, setPaused] = useState(false);

  return (
    <div className="audio-row">
      <div className="audio-marquee" data-paused={paused}>
        <span>{text}</span>
      </div>
      <button
        className="marquee-control"
        type="button"
        onClick={() => setPaused(!paused)}
      >
        {paused ? 'Resume text animation' : 'Pause text animation'}
      </button>
    </div>
  );
}
