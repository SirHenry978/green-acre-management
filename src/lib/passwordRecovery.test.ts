import { afterEach, expect, it, vi } from 'vitest';
const auth = vi.hoisted(() => ({ resetPasswordForEmail: vi.fn(), updateUser: vi.fn(), signOut: vi.fn() }));
vi.mock('@/lib/backend', () => ({ supabase: { auth } }));
import { confirmPasswordReset, requestPasswordReset } from './api';
afterEach(() => { sessionStorage.clear(); vi.resetAllMocks(); });
it('requests a Cloud recovery email with a same-origin public reset destination', async () => {
  auth.resetPasswordForEmail.mockResolvedValue({ error: null });
  await requestPasswordReset(' worker@example.com ');
  expect(auth.resetPasswordForEmail).toHaveBeenCalledWith('worker@example.com', { redirectTo: `${window.location.origin}/#/reset-password` });
});
it('rejects a Django reset token without a Cloud recovery session', async () => {
  await expect(confirmPasswordReset('old-uid', 'old-token', 'New-test-pass!98')).rejects.toThrow('valid password reset email');
  expect(auth.updateUser).not.toHaveBeenCalled();
});
it('updates a recovery password without requiring the old password and signs out', async () => {
  sessionStorage.setItem('farmiq.recovery', 'true');
  auth.updateUser.mockResolvedValue({ error: null }); auth.signOut.mockResolvedValue({ error: null });
  await confirmPasswordReset('', '', 'New-test-pass!98');
  expect(auth.updateUser).toHaveBeenCalledWith({ password: 'New-test-pass!98' });
  expect(auth.signOut).toHaveBeenCalledTimes(1);
  expect(sessionStorage.getItem('farmiq.recovery')).toBeNull();
});
it('does not claim success when Cloud rejects an expired reset', async () => {
  sessionStorage.setItem('farmiq.recovery', 'true');
  auth.updateUser.mockResolvedValue({ error: new Error('Invalid or expired link.') });
  await expect(confirmPasswordReset('', '', 'New-test-pass!98')).rejects.toThrow('Invalid or expired link.');
  expect(auth.signOut).not.toHaveBeenCalled();
});
