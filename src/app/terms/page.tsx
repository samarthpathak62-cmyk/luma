import type { Metadata } from 'next';

import { DEFAULT_ANNOUNCEMENT } from '@/lib/legal';

import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Use – Luma Stream',
  description: 'Terms of use for Luma Stream.',
};

export default function TermsPage() {
  return (
    <LegalPage title='Terms of Use' updated='December 2026'>
      <p>
        By using Luma Stream you agree to these terms. If you do not agree,
        please do not use the site.
      </p>
      <h2>Use of the service</h2>
      <ul>
        <li>You must follow the laws that apply to you.</li>
        <li>
          You are responsible for your account and for keeping your password
          safe.
        </li>
        <li>Do not abuse, scrape, overload or try to break the service.</li>
      </ul>
      <h2>Notice</h2>
      {DEFAULT_ANNOUNCEMENT.split('\n\n').map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
      <h2>Changes</h2>
      <p>
        We may update the service or these terms at any time. Continuing to use
        the site means you accept the updated terms.
      </p>
    </LegalPage>
  );
}
