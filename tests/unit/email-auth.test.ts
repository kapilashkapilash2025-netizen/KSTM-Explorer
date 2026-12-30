// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loginWithEmail, registerWithEmail } from '@/lib/emailAuth';

vi.mock('@/lib/firebase', () => ({ auth: null }));

describe('device-local email accounts', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    });
  });

  it('logs in only with the registered password and never stores it as text', async () => {
    await registerWithEmail('Test User', 'Test@Example.com', 'sample-pass-1');
    expect(localStorage.getItem('localAccounts')).not.toContain('sample-pass-1');
    await expect(loginWithEmail('test@example.com', 'sample-pass-1')).resolves.toMatchObject({ fullName: 'Test User' });
    await expect(loginWithEmail('test@example.com', 'wrong-pass')).rejects.toThrow('Incorrect');
    await expect(loginWithEmail('nobody@example.com', 'sample-pass-1')).rejects.toThrow('Incorrect');
  });

  it('rejects duplicates and short passwords', async () => {
    await registerWithEmail('A', 'a@example.com', 'sample-pass-1');
    await expect(registerWithEmail('B', 'a@example.com', 'sample-pass-2')).rejects.toThrow('already exists');
    await expect(registerWithEmail('C', 'c@example.com', '123')).rejects.toThrow('at least 6');
  });
});
