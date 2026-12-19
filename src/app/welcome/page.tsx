import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';

import { getSiteUrl } from '@/lib/site-url';

import DiscordJoinButton from '@/components/DiscordJoinButton';
import SiteFooter from '@/components/SiteFooter';

const TITLE = 'Luma Stream – Discover Movies, TV Shows & Anime';
const DESCRIPTION =
  'Luma Stream is a movie, TV show and anime discovery site: browse trending titles, read details and ratings, and find where to watch in your language. Create a free account to save favorites and continue watching.';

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

const FEATURES = [
  [
    'Discover',
    'Trending, top rated and curated rows for movies, TV shows and anime.',
  ],
  ['Details', 'Cast, ratings, seasons, episodes and trailers for every title.'],
  [
    'Your language',
    'Choose subtitle and audio language preferences and switch servers when one is down.',
  ],
  [
    'Your library',
    'Favorites and continue-watching sync to your free account.',
  ],
] as const;

const FAQ = [
  [
    'Is Luma Stream free?',
    'Yes. Creating an account is free and only needs an email confirmation.',
  ],
  [
    'Does Luma Stream host videos?',
    'No. Luma Stream only provides search, indexing and links. Media is provided by third-party services, which are responsible for their own content.',
  ],
  [
    'How do I report content?',
    'Rights holders can contact us through our Discord server or the site owner with ownership proof and the link, and we will review and act in line with the law.',
  ],
] as const;

export default function WelcomePage() {
  const base = getSiteUrl();
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Luma Stream',
    description: DESCRIPTION,
    ...(base ? { url: base } : {}),
  };

  return (
    <main className='min-h-screen bg-black px-4 py-12 text-white'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className='mx-auto max-w-3xl'>
        <Image
          src='/logo.png'
          alt='Luma Stream'
          width={224}
          height={56}
          priority
          className='mx-auto mb-8 h-14 w-auto'
        />
        <h1 className='text-center text-3xl font-bold sm:text-4xl'>
          Discover movies, TV shows &amp; anime
        </h1>
        <p className='mx-auto mt-4 max-w-xl text-center text-zinc-300'>
          {DESCRIPTION}
        </p>

        <div className='mt-8 flex flex-wrap items-center justify-center gap-3'>
          <Link
            href='/login'
            className='rounded-lg bg-white px-6 py-3 font-semibold text-black hover:bg-zinc-200'
          >
            Sign in / Sign up
          </Link>
          <DiscordJoinButton className='h-12 px-5' />
        </div>

        <section
          className='mt-14 grid gap-4 sm:grid-cols-2'
          aria-label='Features'
        >
          {FEATURES.map(([title, text]) => (
            <div
              key={title}
              className='rounded-2xl border border-white/10 bg-white/5 p-5'
            >
              <h2 className='text-lg font-semibold'>{title}</h2>
              <p className='mt-1 text-sm text-zinc-300'>{text}</p>
            </div>
          ))}
        </section>

        <section className='mt-14' aria-label='FAQ'>
          <h2 className='mb-4 text-2xl font-bold'>FAQ</h2>
          <div className='space-y-4'>
            {FAQ.map(([q, a]) => (
              <div key={q}>
                <h3 className='font-semibold'>{q}</h3>
                <p className='text-sm text-zinc-300'>{a}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
      <SiteFooter />
    </main>
  );
}
