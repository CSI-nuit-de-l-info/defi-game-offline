import React, { useEffect, useRef, useState } from 'react';
import './offlineArcade.css';

const GAME = '/offline.html';

// Registers the service worker that shows the Pingo mini-game when a page
// cannot load offline. Failing to register (unsupported browser, file://,
// private mode) only loses the fallback; the museum works as before.
export function registerOfflineGame() {
  if (!('serviceWorker' in navigator)) return;
  const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}

// The game can only be shown once the service worker has cached it, because
// without a network the iframe has nowhere else to load it from.
async function gameAvailable() {
  try { return Boolean(await caches.match(GAME)); } catch { return false; }
}

// When the connection drops during a visit, the game opens over the page,
// like Chrome's dinosaur. It never closes by itself: when the network
// returns the visitor is told, and goes back to the museum when they choose.
export function OfflineArcade() {
  const dialog = useRef(null);
  const [open, setOpen] = useState(false);
  const [online, setOnline] = useState(() => navigator.onLine);

  useEffect(() => {
    let cancelled = false;
    const lost = async () => {
      setOnline(false);
      if (await gameAvailable() && !cancelled) setOpen(true);
    };
    const back = () => setOnline(true);
    window.addEventListener('offline', lost);
    window.addEventListener('online', back);
    if (!navigator.onLine) lost();
    return () => {
      cancelled = true;
      window.removeEventListener('offline', lost);
      window.removeEventListener('online', back);
    };
  }, []);

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    if (open && !node.open) node.showModal();
    if (!open && node.open) node.close();
  }, [open]);

  return (
    <dialog ref={dialog} className="offline-arcade" aria-labelledby="offline-arcade-title" onClose={() => setOpen(false)}>
      <header className="offline-arcade-bar">
        <p id="offline-arcade-title" role="status">
          {online
            ? <><strong>Connexion rétablie.</strong> Terminez votre partie ou revenez au musée.</>
            : <><strong>Hors connexion.</strong> Le musée reviendra avec le réseau. En attendant, aidez Pingo.</>}
        </p>
        <button type="button" className={online ? 'primary' : undefined} onClick={() => setOpen(false)}>
          {online ? 'Revenir au musée' : 'Fermer'}
        </button>
      </header>
      {open && <iframe src={GAME} title="Pingo, le jeu hors connexion" className="offline-arcade-game" />}
    </dialog>
  );
}
