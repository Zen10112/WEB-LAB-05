export function ChatRoom({ user }) {
  return (
    <section className="chat-room" aria-labelledby="room-heading">
      <h2 id="room-heading">General room</h2>
      <div className="message-list" role="log" aria-label="Messages">
        <p>{user ? 'Your conversation will appear here.' : 'Sign in to access this room.'}</p>
      </div>
      <label htmlFor="message">Message</label>
      <textarea id="message" disabled rows={3} aria-describedby="delivery-status" />
      <div className="composer-footer">
        <p id="delivery-status">Message delivery awaits the realtime connection task.</p>
        <button type="button" disabled>Send</button>
      </div>
    </section>
  );
}
