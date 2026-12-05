import { useEffect, useRef, useState } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import { auth, firebaseSetupError } from './firebase.js';
import { ChatRoom } from './components/ChatRoom.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(Boolean(auth));
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    const unsubscribe = auth && onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
      setChecking(false);
    }, () => {
      setError('Could not restore your sign-in session.');
      setChecking(false);
    });
    return () => {
      mounted.current = false;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  async function signIn() {
    if (!auth || pending) return;
    setPending(true);
    setError('');
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (error) {
      if (mounted.current) {
        setError(error.code === 'auth/popup-closed-by-user'
          ? 'The sign-in popup was closed. You can try again.'
          : `Google sign-in failed (${error.code || 'unknown error'}). Check Firebase configuration and try again.`);
      }
    } finally {
      if (mounted.current) setPending(false);
    }
  }

  return (
    <main>
      <header>
        <h1>Room chat</h1>
        {user ? <p className="account">{user.displayName || user.email || 'Signed in'}</p> : (
          <button type="button" onClick={signIn} disabled={!auth || checking || pending}>
            {pending ? 'Signing in…' : 'Sign in with Google'}
          </button>
        )}
      </header>
      {firebaseSetupError && <p className="setup-note" role="status">Firebase setup required. {firebaseSetupError}</p>}
      {checking && <p role="status">Checking sign-in…</p>}
      {error && <p role="alert">{error}</p>}
      <ChatRoom key={user?.uid || 'signed-out'} user={user} />
    </main>
  );
}
