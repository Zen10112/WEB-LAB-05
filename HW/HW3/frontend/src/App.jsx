import { useCallback, useEffect, useState } from 'react';
import { useAppDispatch, useAppState } from './context/AppProvider.jsx';
import { useRealtimeRoom } from './hooks/useRealtimeRoom.js';
import { fetchRoomMessages, sendRoomMessage } from './api/messages.js';
import {
  isFirebaseConfigured,
  signInWithGoogle,
  signOutUser,
  subscribeAuthState,
} from './lib/firebase.js';
import { RoomDrawer } from './components/RoomDrawer.jsx';
import { ChatPane } from './components/ChatPane.jsx';
import './styles/Chat.css';

export default function App() {
  const { activeRoom, user, drawerOpen } = useAppState();
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [authError, setAuthError] = useState('');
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

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError('');

    fetchRoomMessages(activeRoom, { signal: controller.signal })
      .then((messages) => {
        if (!controller.signal.aborted) {
          dispatch({
            type: 'SET_ROOM_MESSAGES',
            payload: { roomId: activeRoom, messages },
          });
          setLoading(false);
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError' || controller.signal.aborted) return;
        setLoadError(err?.message || 'Unable to load room messages');
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [activeRoom, dispatch]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        dispatch({ type: 'TOGGLE_DRAWER', payload: false });
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [drawerOpen, dispatch]);

  const handleGoogleSignIn = useCallback(async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err?.message || 'Google sign-in failed');
    }
  }, []);

  const handleSignOut = useCallback(async () => {
    setAuthError('');
    await signOutUser();
  }, []);

  const handleSendMessage = useCallback(
    async (text) => {
      if (!user) {
        throw new Error('Sign in required to send messages');
      }
      const token = await user.getIdToken();
      const created = await sendRoomMessage(activeRoom, text, token);
      dispatch({ type: 'APPEND_MESSAGE', payload: created });
    },
    [activeRoom, dispatch, user],
  );

  return (
    <main className="chat-shell">
      <div className="chat-layout">
        <RoomDrawer />
        {drawerOpen ? (
          <div
            className="drawer-backdrop"
            aria-hidden="true"
            onClick={() =>
              dispatch({ type: 'TOGGLE_DRAWER', payload: false })
            }
          />
        ) : null}
        <ChatPane
          loading={loading}
          loadError={loadError}
          authError={authError}
          firebaseReady={firebaseReady}
          onSignIn={handleGoogleSignIn}
          onSignOut={handleSignOut}
          onSendMessage={handleSendMessage}
        />
      </div>
    </main>
  );
}
