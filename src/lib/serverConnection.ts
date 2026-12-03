export type ServerMode = 'online' | 'local';
export interface ServerConnection { mode: ServerMode; onlineUrl: string; localUrl: string }
const KEY = 'farmiq.serverConnection';
const LOCAL_URL = 'http://127.0.0.1:8000';

export function normalizeServerUrl(value: string, mode: ServerMode): string {
  let url: URL;
  try { url = new URL(value.trim()); } catch { throw new Error('Enter a complete server address, including https:// or http://.'); }
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash || (url.pathname !== '/' && url.pathname !== '')) {
    throw new Error('Use the server origin only, without credentials, a path, or query parameters.');
  }
  const host = url.hostname;
  const privateHost = host === 'localhost' || host === '[::1]' || /^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^172\.(1[6-9]|2\d|3[01])\./.test(host);
  if (mode === 'online' && (url.protocol !== 'https:' || privateHost)) throw new Error('Online servers need a public HTTPS address.');
  if (mode === 'local' && !privateHost) throw new Error('Use localhost or a private network address for your local server.');
  return url.origin;
}

export function getServerConnection(): ServerConnection {
  const configured = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  let defaults: ServerConnection = { mode: 'local', onlineUrl: '', localUrl: LOCAL_URL };
  if (configured) {
    try { defaults = { ...defaults, mode: 'online', onlineUrl: normalizeServerUrl(configured, 'online') }; }
    catch { try { defaults.localUrl = normalizeServerUrl(configured, 'local'); } catch { /* retain safe local default */ } }
  }
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && (saved.mode === 'online' || saved.mode === 'local')) {
      const connection = { mode: saved.mode, onlineUrl: typeof saved.onlineUrl === 'string' ? saved.onlineUrl : '', localUrl: typeof saved.localUrl === 'string' ? saved.localUrl : LOCAL_URL } as ServerConnection;
      normalizeServerUrl(connection.mode === 'online' ? connection.onlineUrl : connection.localUrl, connection.mode);
      return connection;
    }
  } catch { /* invalid saved settings cannot redirect API requests */ }
  return defaults;
}

export function getApiBaseUrl(): string {
  const connection = getServerConnection();
  return normalizeServerUrl(connection.mode === 'online' ? connection.onlineUrl : connection.localUrl, connection.mode);
}

export function saveServerConnection(connection: ServerConnection): boolean {
  const nextUrl = normalizeServerUrl(connection.mode === 'online' ? connection.onlineUrl : connection.localUrl, connection.mode);
  const changed = nextUrl !== getApiBaseUrl();
  localStorage.setItem(KEY, JSON.stringify({ ...connection, [connection.mode === 'online' ? 'onlineUrl' : 'localUrl']: nextUrl }));
  if (changed) {
    localStorage.removeItem('farmiq.access');
    localStorage.removeItem('farmiq.refresh');
  }
  return changed;
}