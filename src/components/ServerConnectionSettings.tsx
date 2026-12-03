import { useState } from 'react';
import { Globe, Monitor, Settings2, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { getServerConnection, normalizeServerUrl, saveServerConnection, type ServerMode } from '@/lib/serverConnection';

export function ServerConnectionSettings({ disabled = false }: { disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [connection, setConnection] = useState(getServerConnection);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [checking, setChecking] = useState(false);
  const active = getServerConnection();
  const address = connection.mode === 'online' ? connection.onlineUrl : connection.localUrl;

  const testConnection = async () => {
    setError(''); setStatus(''); setChecking(true);
    try {
      const url = normalizeServerUrl(address, connection.mode);
      const response = await fetch(`${url}/api/me/`, { credentials: 'omit', signal: AbortSignal.timeout(10000) });
      const body = await response.json();
      if (!(response.ok || (response.status === 401 && typeof body.detail === 'string'))) throw new Error('The server did not return the expected sign-in response.');
      setStatus('Server reached. Sign in after saving.');
    } catch (err) {
      setError(err instanceof TypeError || (err instanceof Error && err.name === 'TimeoutError') ? 'Cannot reach this server. Check its address, allowed website origins, and whether it is running.' : err instanceof Error ? err.message : 'Cannot reach this server.');
    } finally { setChecking(false); }
  };

  const save = (event: React.FormEvent) => {
    event.preventDefault();
    try {
      const changed = saveServerConnection(connection);
      if (changed) { window.location.hash = '/login'; window.location.reload(); }
      else setOpen(false);
    } catch (err) { setError(err instanceof Error ? err.message : 'Unable to save server settings.'); }
  };

  return <>
    <div className="mt-6 flex items-center justify-between gap-3 border-t border-border pt-4 text-sm">
      <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
        {active.mode === 'online' ? <Globe className="h-4 w-4 shrink-0" /> : <Monitor className="h-4 w-4 shrink-0" />}
        {active.mode === 'online' ? 'Online server' : 'Local server'}
      </span>
      <Button variant="ghost" size="sm" disabled={disabled} onClick={() => { setConnection(getServerConnection()); setError(''); setStatus(''); setOpen(true); }}>
        <Settings2 className="mr-2 h-4 w-4" />Connection
      </Button>
    </div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-[calc(100%-2rem)] sm:max-w-lg max-h-[90dvh] overflow-y-auto">
        <DialogHeader><DialogTitle>Server connection</DialogTitle><DialogDescription>Django account server</DialogDescription></DialogHeader>
        <form onSubmit={save} className="space-y-5">
          <Tabs value={connection.mode} onValueChange={mode => { setConnection({ ...connection, mode: mode as ServerMode }); setError(''); setStatus(''); }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="online"><Globe className="mr-2 h-4 w-4" />Online</TabsTrigger>
              <TabsTrigger value="local"><Monitor className="mr-2 h-4 w-4" />Local</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="space-y-2">
            <label htmlFor="server-address" className="text-sm font-medium">{connection.mode === 'online' ? 'Online server address' : 'Local server address'}</label>
            <input id="server-address" type="url" className="input-farm" required value={address} placeholder={connection.mode === 'online' ? 'https://your-server-address' : 'http://127.0.0.1:8000'} onChange={event => { setConnection({ ...connection, [connection.mode === 'online' ? 'onlineUrl' : 'localUrl']: event.target.value }); setError(''); setStatus(''); }} />
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          {status && <p role="status" className="text-sm text-primary">{status}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button type="button" variant="outline" disabled={checking} onClick={testConnection}>{checking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Test connection</Button>
            <Button type="submit" disabled={checking}>Save connection</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  </>;
}