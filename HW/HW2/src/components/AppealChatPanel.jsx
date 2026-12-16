import { useState } from 'react';
import {
  detectPromptInjection,
  sanitizeUntrustedText,
  wrapUntrustedChatData,
} from '../webmcp/safety.js';

export function AppealChatPanel({ messages, clipIds, onSubmitAppeal }) {
  const [authorTag, setAuthorTag] = useState('');
  const [playerTag, setPlayerTag] = useState('Himass');
  const [clipId, setClipId] = useState(clipIds[0] || '');
  const [messageText, setMessageText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (detectPromptInjection(authorTag) || detectPromptInjection(messageText)) {
      setStatusMessage(
        'Message blocked: prompt-injection directive detected in untrusted input.',
      );
      return;
    }

    const cleanAuthor = sanitizeUntrustedText(authorTag);
    const bounded = wrapUntrustedChatData(messageText);

    if (!cleanAuthor || !bounded.cleanText) {
      setStatusMessage('Please enter both your author tag and appeal message.');
      return;
    }

    onSubmitAppeal({
      authorTag: cleanAuthor,
      playerTag,
      clipId,
      message: bounded.cleanText,
      boundedData: bounded.boundedText,
      trustLevel: bounded.trustLevel,
      source: 'human',
    });

    setMessageText('');
    setStatusMessage('Appeal message posted to the community stream.');
  }

  return (
    <section className="panel chat-panel" aria-label="Community appeal and chat">
      <h2 className="panel-title">Community Appeal &amp; Chat Stream</h2>

      <ol className="chat-log" aria-live="polite">
        {messages.map((item) => (
          <li key={item.id} className="chat-entry">
            <div className="chat-entry__meta">
              <strong>{item.authorTag}</strong>
              <span className="pill">
                {item.playerTag} · {item.clipId}
              </span>
              <time dateTime={item.createdAt}>
                {new Date(item.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </time>
            </div>
            <p className="chat-entry__body">{item.message}</p>
          </li>
        ))}
      </ol>

      <form className="appeal-form" onSubmit={handleSubmit} noValidate>
        <div className="form-row">
          <label htmlFor="appeal-author">Author Tag</label>
          <input
            id="appeal-author"
            name="authorTag"
            type="text"
            value={authorTag}
            onChange={(e) => setAuthorTag(e.target.value)}
            placeholder="e.g. AnalystVN"
            required
          />
        </div>

        <div className="form-row form-row--split">
          <div>
            <label htmlFor="appeal-player">Player</label>
            <select
              id="appeal-player"
              name="playerTag"
              value={playerTag}
              onChange={(e) => setPlayerTag(e.target.value)}
            >
              <option value="Himass">Himass</option>
              <option value="TanVuu">TanVuu</option>
            </select>
          </div>

          <div>
            <label htmlFor="appeal-clip">Clip Reference</label>
            <select
              id="appeal-clip"
              name="clipId"
              value={clipId}
              onChange={(e) => setClipId(e.target.value)}
            >
              {clipIds.map((id) => (
                <option key={id} value={id}>
                  {id}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-row">
          <label htmlFor="appeal-message">Appeal Message</label>
          <textarea
            id="appeal-message"
            name="message"
            rows={3}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Reference handcam telemetry or ban timeline delta..."
            required
          />
        </div>

        <button type="submit" className="btn btn--primary">
          Submit Appeal
        </button>

        {statusMessage ? (
          <p className="form-status" role="status" aria-live="polite">
            {statusMessage}
          </p>
        ) : null}
      </form>
    </section>
  );
}
