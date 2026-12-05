import { useEffect, useRef, useState } from 'react';
import { useRealtimeRoom } from '../hooks/useRealtimeRoom.js';
import { mergeMessages, messageRequest } from '../messages.js';
import { Send } from 'lucide-react';
import styles from './ChatRoom.module.css';

export function ChatRoom({ user }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const active = useRef(false);
  const pending = useRef(false);
  const connection = useRealtimeRoom(user?.uid ? 'general' : '', message => {
    setMessages(previous => mergeMessages(previous, [message]));
  });

  useEffect(() => {
    active.current = true;
    return () => { active.current = false; };
  }, []);

  // Fetch after subscription (and after SDK re-subscription) to close the history/live gap.
  useEffect(() => {
    if (!user?.uid || !connection.revision) return;
    const controller = new AbortController();
    messageRequest(user, '?roomId=general', { signal: controller.signal })
      .then(history => {
        if (!controller.signal.aborted) setMessages(previous => mergeMessages(previous, history));
      })
      .catch(error => { if (!controller.signal.aborted) setError(error.message); });
    return () => controller.abort();
  }, [user, connection.revision]);

  async function send(event) {
    event.preventDefault();
    if (pending.current || !user || !draft.trim() || connection.status !== 'connected') return;
    pending.current = true;
    setSending(true);
    setError('');
    try {
      const message = await messageRequest(user, '', {
        method: 'POST', body: JSON.stringify({ roomId: 'general', text: draft.trim() }),
      });
      if (active.current) {
        setMessages(previous => mergeMessages(previous, [message]));
        setDraft('');
      }
    } catch (error) {
      if (active.current) setError(`${error.message}. Refresh history before retrying if the send outcome is uncertain.`);
    } finally {
      pending.current = false;
      if (active.current) setSending(false);
    }
  }

  const connected = Boolean(user) && connection.status === 'connected';
  return (
    <section className={styles.room} aria-labelledby="room-heading">
      <h2 id="room-heading">General room</h2>
      <div className={styles.messages} role="log" aria-label="Messages" aria-live="polite"
        aria-relevant="additions text" aria-atomic="false" tabIndex={0}>
        {!messages.length && <p>{user ? 'No messages loaded yet.' : 'Sign in to access this room.'}</p>}
        <ul>
          {messages.map(message => <li key={message._id}>
            <strong>{message.senderName}</strong>
            <p>{message.text}</p>
            <time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString()}</time>
          </li>)}
        </ul>
      </div>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={send}>
        <label htmlFor="message">Message</label>
        <textarea id="message" value={draft} onChange={event => setDraft(event.target.value)}
          disabled={!connected || sending} maxLength={2000} required rows={3} aria-describedby="delivery-status" />
        <div className={`${styles.footer} flex flex-wrap items-center justify-between gap-4`}>
          <p id="delivery-status" role="status">{connected ? 'Connected to General room.'
            : connection.status === 'unconfigured' ? 'Sign in and configure Pusher to connect.'
              : connection.status === 'error' ? 'Realtime connection unavailable. Check Pusher configuration/network.' : 'Connecting…'}</p>
          <button type="submit" disabled={!connected || sending || !draft.trim()}>
            <Send size={18} aria-hidden="true" focusable="false" />
            {sending ? 'Sending…' : 'Send'}
          </button>
        </div>
      </form>
    </section>
  );
}
