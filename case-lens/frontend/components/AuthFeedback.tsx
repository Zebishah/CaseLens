'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { consumeAuthFeedback } from '../lib/auth-feedback';

export function AuthFeedback() {
  const pathname = usePathname();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setMessage(consumeAuthFeedback()), 0);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(null), 6000);
    return () => window.clearTimeout(timer);
  }, [message]);

  if (!message) return null;
  return <aside className="auth-feedback-toast">
    <span className="auth-feedback-icon" aria-hidden="true">✓</span>
    <div role="status" aria-live="polite"><strong>All set</strong><p>{message}</p></div>
    <button type="button" aria-label="Dismiss notification" onClick={() => setMessage(null)}>×</button>
  </aside>;
}
