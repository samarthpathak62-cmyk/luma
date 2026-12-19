import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'About – Luma Stream',
  description:
    'About Luma Stream: a movie, TV show and anime discovery site with language and server options.',
};

export default function AboutPage() {
  return (
    <LegalPage title='About Luma Stream'>
      <p>
        Luma Stream is a discovery site for movies, TV shows and anime. You can
        browse trending and top-rated titles, read details, ratings and
        trailers, and keep a personal library of favorites and watch history.
      </p>
      <h2>What we do and don&apos;t do</h2>
      <ul>
        <li>
          We provide search, indexing and links. Titles, artwork and metadata
          come from public sources such as TMDB.
        </li>
        <li>
          We do <strong>not</strong> upload, store or host any video files.
          Playback is provided by third-party services and is their
          responsibility.
        </li>
        <li>Creating an account is free and never asks for payment details.</li>
      </ul>
      <p>
        This product uses the TMDB API but is not endorsed or certified by TMDB.
      </p>
    </LegalPage>
  );
}
