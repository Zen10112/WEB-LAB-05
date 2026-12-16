import { useAppDispatch, useAppState } from '../context/AppProvider.jsx';

export function RoomDrawer() {
  const { activeRoom, rooms, drawerOpen, theme } = useAppState();
  const dispatch = useAppDispatch();

  return (
    <aside
      id="room-drawer"
      className="room-drawer"
      data-open={drawerOpen}
      aria-label="Chat rooms"
    >
      <div className="room-drawer__header">
        <h2 className="room-drawer__title">Tactical Rooms</h2>
        <button
          type="button"
          className="btn btn--ghost drawer-close-btn"
          aria-label="Close rooms drawer"
          onClick={() => dispatch({ type: 'TOGGLE_DRAWER', payload: false })}
        >
          Close
        </button>
      </div>

      <nav className="room-list" aria-label="Room selector">
        {rooms.map((room) => {
          const isActive = room.id === activeRoom;
          return (
            <button
              key={room.id}
              type="button"
              className="room-item"
              aria-pressed={isActive}
              onClick={() => dispatch({ type: 'SET_ROOM', payload: room.id })}
            >
              <span className="room-item__name">{room.name}</span>
              <span className="room-item__subtitle">{room.subtitle}</span>
            </button>
          );
        })}
      </nav>

      <div className="room-drawer__footer">
        <button
          type="button"
          className="btn btn--ghost"
          aria-pressed={theme === 'light'}
          onClick={() =>
            dispatch({
              type: 'SET_THEME',
              payload: theme === 'dark' ? 'light' : 'dark',
            })
          }
        >
          Theme: {theme === 'dark' ? 'Dark' : 'Light'}
        </button>
      </div>
    </aside>
  );
}
