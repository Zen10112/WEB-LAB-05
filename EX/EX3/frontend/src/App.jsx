import { useEffect, useRef, useState } from 'react';
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup } from 'firebase/auth';
import { auth, firebaseSetupError } from './firebase.js';
import { ChatRoom } from './components/ChatRoom.jsx';
import { useEvidenceMcp } from './hooks/useEvidenceMcp.js';
import { evidenceClips } from './data/evidenceClips.js';
import { useSupportMessageMcp } from './hooks/useSupportMessageMcp.js';
import { LogIn } from 'lucide-react';

export default function App() {
  const evidenceStatus = useEvidenceMcp(evidenceClips);
  const [user, setUser] = useState(null);
  useSupportMessageMcp(user);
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
    <main className="mx-auto min-h-dvh max-w-[52rem] p-[clamp(1rem,3vw,2rem)] [overflow-wrap:anywhere]">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="m-0 text-[2em] font-bold">Room chat</h1>
        {user ? <p className="account">{user.displayName || user.email || 'Signed in'}</p> : (
          <button type="button" onClick={signIn} disabled={!auth || checking || pending}>
            <LogIn size={18} aria-hidden="true" focusable="false" />
            {pending ? 'Signing in…' : 'Sign in with Google'}
          </button>
        )}
      </header>
      {firebaseSetupError && <p className="border border-[#a7b7c8] bg-[#edf3fa] p-4" role="status">Firebase setup required. {firebaseSetupError}</p>}
      {checking && <p role="status">Checking sign-in…</p>}
      {error && <p role="alert">{error}</p>}
      <p>Evidence search uses illustrative teaching data only. {evidenceStatus === 'registered'
        ? 'Read-only search is available to browser agents.'
        : evidenceStatus === 'error' ? 'Read-only search could not be registered.'
          : evidenceStatus === 'unsupported' ? 'Read-only search is unavailable in this browser.' : 'Preparing read-only search…'}</p>
      <ChatRoom key={user?.uid || 'signed-out'} user={user} />
    </main>
  );
}
