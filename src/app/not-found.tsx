import Link from 'next/link';

export default function NotFound() {
  return (
    <main className='flex min-h-screen flex-col items-center justify-center bg-black px-6 text-center text-white'>
      <p className='text-6xl font-bold text-zinc-600'>404</p>
      <h1 className='mt-4 text-2xl font-semibold'>
        This page doesn&apos;t exist
      </h1>
      <p className='mt-2 max-w-md text-zinc-400'>
        The link might be wrong, or the page has moved.
      </p>
      <div className='mt-6 flex gap-3'>
        <Link
          href='/'
          className='rounded-lg bg-white px-5 py-2.5 font-semibold text-black hover:bg-zinc-200'
        >
          Back to home
        </Link>
        <Link
          href='/faq'
          className='rounded-lg border border-white/20 px-5 py-2.5 hover:bg-white/10'
        >
          FAQ
        </Link>
      </div>
    </main>
  );
}
