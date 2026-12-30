import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from 'firebase/auth';
import { auth } from './firebase';

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  role: 'user';
}

interface LocalAccount {
  id: string;
  fullName: string;
  email: string;
  salt: string;
  hash: string;
}

// Without Firebase keys, accounts live on this device only. Passwords are never stored as text.
const ACCOUNTS_KEY = 'localAccounts';
const WRONG_LOGIN = 'Incorrect email or password.';

const readAccounts = (): LocalAccount[] => JSON.parse(localStorage.getItem(ACCOUNTS_KEY) || '[]');

const toHex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: encoder.encode(salt), iterations: 100_000 },
    key,
    256
  );
  return toHex(new Uint8Array(bits));
}

function friendlyError(err: unknown): Error {
  const code = (err as { code?: string }).code;
  const messages: Record<string, string> = {
    'auth/invalid-credential': WRONG_LOGIN,
    'auth/email-already-in-use': 'An account with this email already exists.',
    'auth/invalid-email': 'Please enter a valid email address.',
    'auth/weak-password': 'Password must be at least 6 characters.',
    'auth/too-many-requests': 'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'No internet connection. Please try again.',
  };
  return new Error((code && messages[code]) || 'Something went wrong. Please try again.');
}

const session = (id: string, fullName: string, email: string): SessionUser => ({ id, fullName, email, role: 'user' });

export async function registerWithEmail(fullName: string, email: string, password: string): Promise<SessionUser> {
  const name = fullName.trim();
  const address = email.trim().toLowerCase();
  if (password.length < 6) throw new Error('Password must be at least 6 characters.');

  if (auth) {
    try {
      const { user } = await createUserWithEmailAndPassword(auth, address, password);
      await updateProfile(user, { displayName: name });
      return session(user.uid, name, address);
    } catch (err) {
      throw friendlyError(err);
    }
  }

  const accounts = readAccounts();
  if (accounts.some((a) => a.email === address)) throw new Error('An account with this email already exists.');
  const salt = toHex(crypto.getRandomValues(new Uint8Array(16)));
  const account = { id: `usr_${salt.slice(0, 12)}`, fullName: name, email: address, salt, hash: await hashPassword(password, salt) };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, account]));
  return session(account.id, name, address);
}

export async function loginWithEmail(email: string, password: string): Promise<SessionUser> {
  const address = email.trim().toLowerCase();

  if (auth) {
    try {
      const { user } = await signInWithEmailAndPassword(auth, address, password);
      return session(user.uid, user.displayName || address.split('@')[0], address);
    } catch (err) {
      throw friendlyError(err);
    }
  }

  const account = readAccounts().find((a) => a.email === address);
  if (!account || account.hash !== (await hashPassword(password, account.salt))) throw new Error(WRONG_LOGIN);
  return session(account.id, account.fullName, account.email);
}

export async function sendReset(email: string): Promise<void> {
  if (!auth) throw new Error('Password reset needs Firebase to be set up.');
  if (!email.trim()) throw new Error('Type your email address first.');
  try {
    await sendPasswordResetEmail(auth, email.trim());
  } catch (err) {
    throw friendlyError(err);
  }
}
