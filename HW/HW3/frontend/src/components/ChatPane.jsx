import { useState } from 'react';
import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';

export function ChatPane({
  loading,
  loadError,
  authError,
  firebaseReady,
  onSignIn,
  onSignOut,
  onSendMessage,
}) {
  const { activeRoom, rooms, messagesByRoom, user, drawerOpen } = useAppState();
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  const currentRoom = rooms.find((room) => room.id === activeRoom) || rooms[0];
  const messages = messagesByRoom[activeRoom] || [];

  async function handleSubmit(event) {
    event.preventDefault();
    const cleanText = draft.trim();
    if (!cleanText || sending) return;

    setSending(true);
    setSendError('');
    try {
      await onSendMessage(cleanText);
      setDraft('');
    } catch (err) {
      setSendError(err?.message || 'Unable to send message');
    } finally {
      setSending(false);
    }
  }

  return (
    <section className="chat-pane" aria-label={currentRoom.name}>
      <header className="chat-header">
        <div className="chat-header__left">
          <button
            type="button"
            className="btn btn--ghost drawer-toggle-btn"
            aria-expanded={drawerOpen}
            aria-controls="room-drawer"
            aria-label="Toggle rooms drawer"
            onClick={() => dispatch({ type: 'TOGGLE_DRAWER' })}
          >
            Rooms
          </button>
          <div>
            <h1 className="chat-header__title">{currentRoom.name}</h1>
            <p className="chat-header__subtitle">{currentRoom.subtitle}</p>
          </div>
        </div>

        <div className="chat-header__auth">
          {user ? (
            <>
              <span className="auth-user">{user.name}</span>
              <button
                type="button"
                className="btn btn--ghost"
                onClick={onSignOut}
              >
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              className="btn btn--primary"
              disabled={!firebaseReady}
              onClick={onSignIn}
            >
              {firebaseReady ? 'Sign in with Google' : 'Auth env needed'}
            </button>
          )}
        </div>
      </header>

      {authError ? (
        <p className="banner banner--error" role="alert">
          {authError}
        </p>
      ) : null}

      {loadError ? (
        <p className="banner banner--error" role="alert">
          {loadError}
        </p>
      ) : null}

      <ol
        className="message-list"
        aria-live="polite"
        aria-label="Room messages"
      >
        {loading && messages.length === 0 ? (
          <li className="message-empty">Loading room messages...</li>
        ) : null}

        {!loading && messages.length === 0 ? (
          <li className="message-empty">
            No messages yet in {currentRoom.name}.
          </li>
        ) : null}

        {messages.map((msg) => {
          const isOwn = Boolean(user && msg.authorUid === user.uid);
          return (
            <li
              key={msg._id}
              className={`message-bubble ${isOwn ? 'message-bubble--own' : ''}`}
            >
              <div className="message-bubble__meta">
                <strong>{msg.authorName || 'Member'}</strong>
                {msg.createdAt ? (
                  <time dateTime={msg.createdAt}>
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </time>
                ) : null}
              </div>
              <p className="message-bubble__text">{msg.text}</p>
            </li>
          );
        })}
      </ol>

      <form className="chat-composer" onSubmit={handleSubmit}>
        <label htmlFor="chat-message-input" className="sr-only">
          Message to {currentRoom.name}
        </label>
        <input
          id="chat-message-input"
          className="composer-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={
            user
              ? `Message ${currentRoom.name}...`
              : 'Sign in with Google to send messages'
          }
          disabled={!user || sending}
          maxLength={1000}
        />
        <button
          type="submit"
          className="btn btn--primary"
          disabled={!user || sending || !draft.trim()}
        >
          {sending ? 'Sending...' : 'Send'}
        </button>
      </form>

      {sendError ? (
        <p className="banner banner--error" role="alert">
          {sendError}
        </p>
      ) : null}
    </section>
  );
}
