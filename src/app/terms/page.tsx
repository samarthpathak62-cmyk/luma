import type { Metadata } from 'next';

import { DEFAULT_ANNOUNCEMENT } from '@/lib/legal';

import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Use | Luma Stream',
  description: 'The rules for using Luma Stream.',
};

export default function TermsPage() {
  return (
    <LegalPage title='Terms of Use' updated='December 2026'>
      <p>
        By using Luma Stream you agree to the points below. If you don&apos;t
        agree, please don&apos;t use the site.
      </p>
      <h2>Using the site</h2>
      <ul>
        <li>Follow the laws that apply where you live.</li>
        <li>
          Your account is your responsibility, so keep your password safe.
        </li>
        <li>Don&apos;t scrape, overload or try to break the site.</li>
      </ul>
      <h2>Please read</h2>
      {DEFAULT_ANNOUNCEMENT.split('\n\n').map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h2>Changes</h2>
      <p>
        We might change the site or these terms. If you keep using the site,
        you&apos;re fine with the new version.
      </p>
    </LegalPage>
  );
}
