import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useCallback, useEffect, useState } from 'react';
import { ALLOWED_EMAIL_1, isEmailAllowed } from '../config/access';
import { auth, db, googleProvider } from '../services/firebase';
import { handleFirestoreError, OperationType } from '../services/firestoreError';

export interface AuthGateState {
  authReady: boolean;
  user: User | null;
  accessDeniedEmail: string | null;
  authError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  dismissDenied: () => void;
}

export function useAuthGate(): AuthGateState {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [accessDeniedEmail, setAccessDeniedEmail] = useState<string | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setAuthReady(true);
        return;
      }

      const verified = firebaseUser.emailVerified;
      const email = firebaseUser.email;

      if (!verified || !isEmailAllowed(email)) {
        const rejectedEmail = email || 'this account';
        try {
          await signOut(auth);
        } catch {
          // ignore sign-out error
        }
        setUser(null);
        setAccessDeniedEmail(rejectedEmail);
        setAuthReady(true);
        return;
      }

      // Sync the partner's user profile cleanly
      const isPartnerOne =
        email?.trim().toLowerCase() === ALLOWED_EMAIL_1.trim().toLowerCase();
      const avatarColor = isPartnerOne ? '#07553B' : '#8A9324';

      setAccessDeniedEmail(null);
      setAuthError(null);
      setUser(firebaseUser);
      setAuthReady(true);

      const userPath = `users/${firebaseUser.uid}`;
      try {
        await setDoc(
          doc(db, 'users', firebaseUser.uid),
          {
            uid: firebaseUser.uid,
            displayName: (firebaseUser.displayName || email?.split('@')[0] || 'Partner').slice(0, 80),
            email: (email || '').slice(0, 120),
            avatarColor,
            ...(firebaseUser.photoURL
              ? { photoUrl: firebaseUser.photoURL.slice(0, 500) }
              : {}),
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      } catch (error) {
        // Surface permission mismatch clearly via structured handler
        handleFirestoreError(error, OperationType.WRITE, userPath);
      }
    });

    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    setAccessDeniedEmail(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user') {
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.');
      } else {
        setAuthError('Could not complete Google Sign-In. Please try again.');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setAccessDeniedEmail(null);
    setAuthError(null);
    await signOut(auth);
  }, []);

  const dismissDenied = useCallback(() => {
    setAccessDeniedEmail(null);
  }, []);

  return {
    authReady,
    user,
    accessDeniedEmail,
    authError,
    signingIn,
    signInWithGoogle,
    logout,
    dismissDenied,
  };
}
