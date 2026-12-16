import { useEffect, useState } from 'react';
import { useAppDispatch, useAppState } from './context/AppProvider.jsx';
import { useRealtimeRoom } from './hooks/useRealtimeRoom.js';
import {
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from './lib/firebase.js';

export default function App() {
  const { activeRoom, rooms, user } = useAppState();
  const dispatch = useAppDispatch();
  const [authError, setAuthError] = useState('');
  const currentRoom = rooms.find((room) => room.id === activeRoom) || rooms[0];
  const firebaseReady = isFirebaseConfigured();

  useRealtimeRoom(activeRoom);

  useEffect(() => {
    return subscribeAuthState((firebaseUser) => {
      if (!firebaseUser) {
        dispatch({ type: 'SET_USER', payload: null });
        return;
      }
      dispatch({
        type: 'SET_USER',
        payload: {
          uid: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email || 'Member',
          email: firebaseUser.email || '',
          getIdToken: () => firebaseUser.getIdToken(),
        },
      });
    });
  }, [dispatch]);

  async function handleGoogleSignIn() {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err?.message || 'Google sign-in failed');
    }
  }

  async function handleSignOut() {
    setAuthError('');
    await signOutUser();
  }

  return (
    <main className="hw3-init">
      <header>
        <h1>HW3 — Multi-Room Real-Time Chat</h1>
        <div>
          {user ? (
            <>
              <span>Signed in as {user.name}</span>{' '}
              <button type="button" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={!firebaseReady}
              onClick={handleGoogleSignIn}
            >
              {firebaseReady
                ? 'Sign in with Google'
                : 'Configure VITE_FIREBASE_* to sign in'}
            </button>
          )}
        </div>
        {authError ? <p role="alert">{authError}</p> : null}
      </header>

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
