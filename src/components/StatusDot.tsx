import React, { useState, useEffect } from 'react';

interface Props {
  url: string;
}

// Status dot – tries to ping public sites via a simple image request
// (will work for many sites that have a favicon; not a real ping)
export const StatusDot: React.FC<Props> = ({ url }) => {
  const [status, setStatus] = useState<'online' | 'offline' | 'unknown'>('unknown');

  useEffect(() => {
    const check = async () => {
      try {
        const parsed = new URL(url);
        // Only attempt for https/http public hosts (not localhost)
        if (parsed.hostname === 'localhost' || parsed.hostname.startsWith('192.') || parsed.hostname.startsWith('10.')) {
          setStatus('unknown');
          return;
        }
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 4000);
        // Use a HEAD or no-cors approach; image approach is most reliable cross-origin
        const img = new Image();
        img.onload = () => { clearTimeout(t); setStatus('online'); };
        img.onerror = () => { clearTimeout(t); setStatus('offline'); };
        img.src = `https://www.google.com/s2/favicons?domain=${parsed.hostname}&sz=16&_=${Date.now()}`;
      } catch {
        setStatus('unknown');
      }
    };
    check();
    const interval = setInterval(check, 60000); // re-check every minute
    return () => clearInterval(interval);
  }, [url]);

  if (status === 'unknown') return null;

  return (
    <div
      className="absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full z-20"
      style={{
        backgroundColor: status === 'online' ? '#4ade80' : '#d1d5db',
        boxShadow: status === 'online' ? '0 0 4px #4ade80' : 'none',
      }}
      title={status === 'online' ? '在线' : '离线或无法访问'}
    />
  );
};
