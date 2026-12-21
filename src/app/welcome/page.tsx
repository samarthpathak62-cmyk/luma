import {
  Bookmark,
  Compass,
  Languages,
  PlayCircle,
  Server,
  Smartphone,
} from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { FAQ_ITEMS } from '@/lib/faq';
import { getSiteUrl } from '@/lib/site-url';

import CookieNotice from '@/components/CookieNotice';
import DiscordJoinButton from '@/components/DiscordJoinButton';
import InstallApp from '@/components/InstallApp';
import SiteFooter from '@/components/SiteFooter';
import WelcomeCta from '@/components/WelcomeCta';

const TITLE = 'Luma Stream – Discover Movies, TV Shows & Anime';
const DESCRIPTION =
  'Luma Stream is a movie, TV show and anime discovery site: browse trending titles, read details and ratings, and find where to watch in your language. Browse freely, then create a free account when you are ready to watch.';

export function generateMetadata(): Metadata {
  const base = getSiteUrl();
  return {
    title: TITLE,
    description: DESCRIPTION,
    alternates: base ? { canonical: `${base}/welcome` } : undefined,
    robots: { index: true, follow: true },
    openGraph: {
      title: TITLE,
      description: DESCRIPTION,
      type: 'website',
      url: base ? `${base}/welcome` : undefined,
      siteName: 'Luma Stream',
      images: base ? [{ url: `${base}/logo.png` }] : undefined,
    },
    twitter: { card: 'summary', title: TITLE, description: DESCRIPTION },
  };
}

const STEPS = [
  [
    'Browse freely',
    'Explore trending rows, details and trailers without an account.',
  ],
  [
    'Press Play',
    'Sign in or create a free account the first time you want to watch.',
  ],
  ['Pick a server & language', 'Switch servers any time if one is slow.'],
] as const;

const FEATURES = [
  {
    icon: Compass,
    title: 'Discover',
    text: 'Trending, top rated and curated rows for movies, TV shows and anime, including Hindi, Tamil, Telugu, Malayalam, Kannada and Korean picks.',
  },
  {
    icon: PlayCircle,
    title: 'Rich details',
    text: 'Cast, ratings, seasons, episodes and trailers for every title.',
  },
  {
    icon: Server,
    title: 'Multiple servers',
    text: 'Several third-party servers with live status dots and automatic fallback when one fails.',
  },
  {
    icon: Languages,
    title: 'Your language',
    text: 'Interface in English, Chinese and Hindi, plus audio and subtitle language preferences.',
  },
  {
    icon: Bookmark,
    title: 'Your library',
    text: 'Favorites, history and continue-watching saved to your free account.',
  },
  {
    icon: Smartphone,
    title: 'Any device',
    text: 'Works in any modern browser, and you can install it on your home screen like an app.',
  },
] as const;

/* eslint-disable-next-line @next/next/no-img-element */
function Shot({ src, alt }: { src: string; alt: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={1280}
      height={720}
      loading='lazy'
      decoding='async'
      className='h-auto w-full rounded-2xl border border-white/10 shadow-2xl shadow-black/60'
    />
  );
}

export default function WelcomePage() {
  const base = getSiteUrl();
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Luma Stream',
      description: DESCRIPTION,
      ...(base ? { url: base } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map(([q, a]) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ];

  return (
    <main className='min-h-screen bg-black text-white'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Hero */}
      <section className='relative overflow-hidden px-4 pb-16 pt-12'>
        <div
          aria-hidden='true'
          className='pointer-events-none absolute left-1/2 top-[-6rem] h-[28rem] w-[44rem] -translate-x-1/2 rounded-full bg-gradient-to-br from-indigo-600/30 via-fuchsia-600/20 to-transparent blur-3xl'
        />
        <div className='relative mx-auto max-w-3xl text-center'>
          <Image
            src='/logo.png'
            alt='Luma Stream'
            width={224}
            height={56}
            priority
            className='mx-auto mb-8 h-14 w-auto'
          />
          <h1 className='text-4xl font-bold leading-tight sm:text-5xl'>
            Discover movies, TV shows{' '}
            <span className='bg-gradient-to-r from-indigo-400 to-fuchsia-400 bg-clip-text text-transparent'>
              &amp; anime
            </span>
          </h1>
          <p className='mx-auto mt-5 max-w-xl text-zinc-300'>{DESCRIPTION}</p>
          <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
            <WelcomeCta />
            <DiscordJoinButton className='h-12 px-5' />
            <InstallApp variant='button' />
          </div>
          <p className='mt-4 text-xs text-zinc-500'>
            Free to browse · Works in your browser or as an installed app · Luma
            Stream does not host videos
          </p>
        </div>
      </section>

      {/* Screenshots */}
      <section
        className='mx-auto max-w-5xl px-4 py-12'
        aria-label='A look inside Luma Stream'
      >
        <h2 className='text-center text-2xl font-bold'>A look inside</h2>
        <p className='mx-auto mt-2 max-w-xl text-center text-sm text-zinc-400'>
          Real screenshots of Luma Stream.
        </p>
        <div className='mt-8 space-y-4'>
          <Shot
            src='/screenshots/home-hero.jpg'
            alt='Luma Stream home screen with a featured title, ratings and a row of trending posters'
          />
          <div className='grid gap-4 sm:grid-cols-2'>
            <Shot
              src='/screenshots/home-rows.jpg'
              alt='Continue Watching and Popular Movies rows'
            />
            <Shot
              src='/screenshots/browse.jpg'
              alt='Browse page with filters and a poster grid with ratings'
            />
          </div>
          <Shot
            src='/screenshots/detail.jpg'
            alt='Title page with Play Now, favorite, share and Trailer buttons'
          />
        </div>
      </section>

      {/* How it works */}
      <section
        className='mx-auto max-w-4xl px-4 py-12'
        aria-label='How it works'
      >
        <h2 className='text-center text-2xl font-bold'>How it works</h2>
        <ol className='mt-8 grid gap-4 sm:grid-cols-3'>
          {STEPS.map(([title, text], i) => (
            <li
              key={title}
              className='rounded-2xl border border-white/10 bg-white/5 p-5'
            >
              <span className='flex h-8 w-8 items-center justify-center rounded-full bg-white text-sm font-bold text-black'>
                {i + 1}
              </span>
              <h3 className='mt-3 font-semibold'>{title}</h3>
              <p className='mt-1 text-sm text-zinc-300'>{text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Features */}
      <section className='mx-auto max-w-5xl px-4 py-12' aria-label='Features'>
        <h2 className='text-center text-2xl font-bold'>
          Everything in one place
        </h2>
        <div className='mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className='rounded-2xl border border-white/10 bg-white/5 p-5 transition-colors hover:bg-white/10'
            >
              <Icon className='h-6 w-6 text-indigo-300' aria-hidden='true' />
              <h3 className='mt-3 text-lg font-semibold'>{title}</h3>
              <p className='mt-1 text-sm text-zinc-300'>{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className='mx-auto max-w-3xl px-4 py-12' aria-label='FAQ'>
        <h2 className='mb-6 text-center text-2xl font-bold'>
          Frequently asked questions
        </h2>
        <div className='space-y-3'>
          {FAQ_ITEMS.slice(0, 6).map(([q, a]) => (
            <details
              key={q}
              className='group rounded-xl border border-white/10 bg-white/5 p-4'
            >
              <summary className='cursor-pointer list-none font-medium'>
                {q}
              </summary>
              <p className='mt-2 text-sm text-zinc-300'>{a}</p>
            </details>
          ))}
        </div>
        <p className='mt-4 text-center text-sm'>
          <Link href='/faq' className='text-sky-400 hover:underline'>
            See all questions
          </Link>
        </p>
      </section>

      {/* Final CTA */}
      <section className='px-4 pb-16 text-center'>
        <h2 className='text-2xl font-bold'>Ready to start?</h2>
        <div className='mt-5 flex justify-center'>
          <WelcomeCta />
        </div>
      </section>

      <SiteFooter />
      <CookieNotice />
    </main>
  );
}
