import { ReactNode } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Sprout } from 'lucide-react';
export const DataBootstrap = ({ children }: { children: ReactNode }) => {
  const { isReady } = useAuth();
  if (!isReady) return <div className="min-h-screen flex flex-col items-center justify-center gap-3 bg-background"><Sprout className="h-8 w-8 text-primary animate-pulse" /><p className="text-sm text-muted-foreground">Loading farm data…</p></div>;
  return <>{children}</>;
};
