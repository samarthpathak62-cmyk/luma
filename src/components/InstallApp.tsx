'use client';

import { Download, Share, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'luma_install_dismissed';

function isStandalone() {
  return (
    window.matchMedia?.('(display-mode: standalone)').matches ||
    (navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

/**
 * Install button/banner. Android & desktop Chrome use the native prompt;
 * iPhone/iPad show the "Share → Add to Home Screen" steps (iOS has no prompt API).
 * variant "banner" is dismissible and remembers the choice; "button" is always shown when installable.
 */
export default function InstallApp({
  variant = 'banner',
}: {
  variant?: 'banner' | 'button';
}) {
  const [evt, setEvt] = useState<InstallEvent | null>(null);
  const [ios, setIos] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [showIosHelp, setShowIosHelp] = useState(false);

  useEffect(() => {
    if (isStandalone()) return;
    const ua = navigator.userAgent;
    const isIos =
      /iPad|iPhone|iPod/.test(ua) ||
      (ua.includes('Mac') && 'ontouchend' in document);
    let dismissed = false;
    try {
      dismissed =
        variant === 'banner' && localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      /* storage unavailable */
    }
    if (dismissed) return;

    if (isIos) {
      setIos(true);
      setHidden(false);
    }
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvt(e as InstallEvent);
      setHidden(false);
    };
    const onInstalled = () => setHidden(true);
    window.addEventListener('beforeinstallprompt', onPrompt);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [variant]);

  if (hidden || (!evt && !ios)) return null;

  const install = async () => {
    if (evt) {
      await evt.prompt();
      const choice = await evt.userChoice;
      if (choice.outcome === 'accepted') setHidden(true);
      setEvt(null);
    } else if (ios) {
      setShowIosHelp((v) => !v);
    }
  };

  const dismiss = () => {
    setHidden(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      /* storage unavailable */
    }
  };

  const help = showIosHelp ? (
    <p className='mt-2 flex flex-wrap items-center gap-1 text-xs text-zinc-300'>
      Tap <Share className='inline h-3.5 w-3.5' aria-hidden='true' /> Share,
      then &quot;Add to Home Screen&quot;.
    </p>
  ) : null;

  if (variant === 'button') {
    return (
      <div className='text-center'>
        <button
          onClick={install}
          className='inline-flex items-center gap-2 rounded-lg border border-white/20 px-5 py-3 font-semibold hover:bg-white/10'
        >
          <Download className='h-4 w-4' aria-hidden='true' />
          Install app
        </button>
        {help}
      </div>
    );
  }

  return (
    <div className='fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.5rem)] z-[900] mx-auto max-w-md rounded-2xl border border-white/15 bg-zinc-900/95 p-3 text-white shadow-xl backdrop-blur md:bottom-4 md:left-auto md:right-4'>
      <div className='flex items-center gap-3'>
        <Download className='h-5 w-5 shrink-0' aria-hidden='true' />
        <div className='min-w-0 flex-1'>
          <p className='text-sm font-semibold'>Install Luma Stream</p>
          <p className='text-xs text-zinc-400'>
            Add it to your home screen and it opens like an app.
          </p>
        </div>
        <button
          onClick={install}
          className='rounded-lg bg-white px-3 py-1.5 text-sm font-semibold text-black'
        >
          Install
        </button>
        <button
          onClick={dismiss}
          aria-label='Dismiss'
          className='p-1 text-zinc-400 hover:text-white'
        >
          <X className='h-4 w-4' />
        </button>
      </div>
      {help}
    </div>
  );
}
