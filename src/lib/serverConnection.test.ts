import { afterEach, expect, it, vi } from 'vitest';
import { getApiBaseUrl, normalizeServerUrl, saveServerConnection } from './serverConnection';
import { apiFetch, loginWithPassword, requestPasswordReset } from './api';

afterEach(() => { localStorage.clear(); vi.unstubAllGlobals(); });

it('uses the chosen hosted Django server for sign-in, records and recovery', async () => {
  saveServerConnection({ mode: 'online', onlineUrl: 'https://farm.example.com/', localUrl: 'http://127.0.0.1:8000' });
  const fetcher = vi.fn().mockImplementation(() => Promise.resolve(new Response(JSON.stringify({ access: 'test-access', refresh: 'test-refresh' }))));
  vi.stubGlobal('fetch', fetcher);
  await loginWithPassword('manager@example.com', 'test-password');
  await apiFetch('/api/db/assets/');
  await requestPasswordReset('manager@example.com');
  expect(fetcher.mock.calls.map(call => call[0])).toEqual(['https://farm.example.com/api/auth/token/', 'https://farm.example.com/api/db/assets/', 'https://farm.example.com/api/auth/password-reset/']);
});

it('switches to local Django and removes the other server session', () => {
  saveServerConnection({ mode: 'online', onlineUrl: 'https://farm.example.com', localUrl: 'http://127.0.0.1:8000' });
  localStorage.setItem('farmiq.access', 'old-access'); localStorage.setItem('farmiq.refresh', 'old-refresh');
  expect(saveServerConnection({ mode: 'local', onlineUrl: 'https://farm.example.com', localUrl: 'http://127.0.0.1:8000' })).toBe(true);
  expect(getApiBaseUrl()).toBe('http://127.0.0.1:8000');
  expect(localStorage.getItem('farmiq.access')).toBeNull();
  expect(localStorage.getItem('farmiq.refresh')).toBeNull();
});

it('retains a session when the server origin does not change', () => {
  localStorage.setItem('farmiq.access', 'same-server-access');
  expect(saveServerConnection({ mode: 'local', onlineUrl: '', localUrl: 'http://127.0.0.1:8000/' })).toBe(false);
  expect(localStorage.getItem('farmiq.access')).toBe('same-server-access');
});

it('requires public HTTPS for online operation', () => {
  expect(() => normalizeServerUrl('http://farm.example.com', 'online')).toThrow();
  expect(() => normalizeServerUrl('https://localhost:8000', 'online')).toThrow();
  expect(normalizeServerUrl('https://farm.example.com', 'online')).toBe('https://farm.example.com');
});

it('limits local operation to the local computer or private network', () => {
  expect(normalizeServerUrl('http://192.168.1.20:8000', 'local')).toBe('http://192.168.1.20:8000');
  expect(() => normalizeServerUrl('http://farm.example.com', 'local')).toThrow();
});

it.each(['https://user:pass@farm.example.com', 'https://farm.example.com/api/', 'https://farm.example.com?token=x', 'https://farm.example.com/#x', 'javascript:alert(1)'])('rejects unsafe server address %s', value => {
  expect(() => normalizeServerUrl(value, 'online')).toThrow();
});