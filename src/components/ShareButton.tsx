'use client';

import { Check, Share2 } from 'lucide-react';
import { useState } from 'react';

export default function ShareButton({
  title,
  className = '',
}: {
  title: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    const text = `Check out ${title} on Luma Stream`;
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* user cancelled or clipboard blocked */
    }
  };

  return (
    <button
      type='button'
      onClick={share}
      aria-label='Share'
      title={copied ? 'Link copied' : 'Share'}
      className={className}
    >
      {copied ? <Check className='h-4 w-4' /> : <Share2 className='h-4 w-4' />}
    </button>
  );
}
