import { useEffect, useState } from 'react';
import AuthCard from './components/AuthCard';

const pathMode = () => (window.location.pathname === '/register' ? 'register' : 'login');

export default function App() {
  const [ready, setReady] = useState(false);
  const [setup, setSetup] = useState(false);

  // Already signed in? Skip the card and go straight to the panel.
  useEffect(() => {
    let alive = true;
    fetch('/api/admin/me', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : { user: null, setup: false }))
      .then((data) => {
        if (!alive) return;
        if (data && data.user) {
          window.location.replace('/admin');
          return;
        }
        setSetup(!!(data && data.setup));
        setReady(true);
      })
      .catch(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (!ready) return null;

  return <AuthCard initialMode={pathMode()} setup={setup} />;
}
