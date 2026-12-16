import { useAppDispatch, useAppState } from './context/AppProvider.jsx';

export default function App() {
  const { activeRoom, rooms } = useAppState();
  const dispatch = useAppDispatch();
  const currentRoom = rooms.find((room) => room.id === activeRoom) || rooms[0];

  return (
    <main className="hw3-init">
      <h1>HW3 — Multi-Room Real-Time Chat</h1>
      <nav aria-label="Chat rooms">
        {rooms.map((room) => (
          <button
            key={room.id}
            type="button"
            aria-pressed={room.id === activeRoom}
            onClick={() => dispatch({ type: 'SET_ROOM', payload: room.id })}
          >
            {room.name}
          </button>
        ))}
      </nav>
      <section aria-label={currentRoom.name}>
        <h2>{currentRoom.name}</h2>
        <p>{currentRoom.subtitle}</p>
      </section>
    </main>
  );
}
