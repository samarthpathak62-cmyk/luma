'use client';

import { useEffect, useState } from 'react';

const field =
  'mt-1 w-full rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-white/40 focus:outline-none';

export default function ReportForm() {
  const [type, setType] = useState('copyright');

  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get('type');
    if (
      t &&
      ['copyright', 'broken', 'feedback', 'request', 'other'].includes(t)
    ) {
      setType(t);
    }
  }, []);
  const [url, setUrl] = useState('');
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [website, setWebsite] = useState(''); // honeypot
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    setError('');
    try {
      const r = await fetch('/api/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type, url, message, contact, website }),
      });
      const d = (await r.json().catch(() => ({}))) as { error?: string };
      if (!r.ok) throw new Error(d.error || 'Could not send your report');
      setState('done');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send');
      setState('idle');
    }
  };

  if (state === 'done') {
    return (
      <div className='rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-300'>
        Thank you. Your report was received and will be reviewed.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className='not-prose space-y-4'>
      <label className='block text-sm'>
        Type
        <select
          value={type}
          onChange={(e) => setType(e.target.value)}
          className={field}
        >
          <option value='copyright'>Copyright / DMCA</option>
          <option value='broken'>Broken link or server</option>
          <option value='request'>Request a title</option>
          <option value='feedback'>Feedback</option>
          <option value='other'>Other</option>
        </select>
      </label>
      <label className='block text-sm'>
        Link{type === 'copyright' ? ' (required)' : ' (optional)'}
        <input
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder='https://…'
          className={field}
        />
      </label>
      <label className='block text-sm'>
        {type === 'request'
          ? 'Title name, year and type (movie / series / anime)'
          : 'Details'}
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={5}
          maxLength={2000}
          required
          placeholder='Describe the issue (at least 10 characters)'
          className={field}
        />
      </label>
      <label className='block text-sm'>
        Your email (optional, so we can reply)
        <input
          type='email'
          value={contact}
          onChange={(e) => setContact(e.target.value)}
          className={field}
        />
      </label>
      {/* Honeypot: hidden from people, bots fill it */}
      <input
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete='off'
        aria-hidden='true'
        className='absolute -left-[9999px] h-0 w-0 opacity-0'
      />
      {error ? <p className='text-sm text-red-400'>{error}</p> : null}
      <button
        type='submit'
        disabled={state === 'sending'}
        className='rounded-lg bg-white px-5 py-2.5 font-semibold text-black hover:bg-zinc-200 disabled:opacity-60'
      >
        {state === 'sending' ? 'Sending…' : 'Send report'}
      </button>
    </form>
  );
}
