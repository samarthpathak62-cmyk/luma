import Link from 'next/link';

const LINKS = [
  ['About', '/about'],
  ['Contact', '/contact'],
  ['Privacy', '/privacy'],
  ['Terms', '/terms'],
  ['FAQ', '/faq'],
  ['DMCA', '/dmca'],
  ['Report content', '/report'],
  ['Request a title', '/report?type=request'],
] as const;

export default function SiteFooter({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <nav
        aria-label='Footer'
        className='mt-4 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-white/10 pt-4 text-xs text-zinc-500'
      >
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} className='hover:text-zinc-300'>
            {label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <footer className='border-t border-white/10 px-4 py-6 text-center text-xs text-zinc-500'>
      <nav
        aria-label='Footer'
        className='flex flex-wrap justify-center gap-x-5 gap-y-2'
      >
        {LINKS.map(([label, href]) => (
          <Link key={href} href={href} className='hover:text-zinc-300'>
            {label}
          </Link>
        ))}
      </nav>
      <p className='mt-3'>
        © {new Date().getFullYear()} Luma Stream. Luma Stream does not host or
        upload any video files.
      </p>
    </footer>
  );
}
