import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'DMCA / Report Content – Luma Stream',
  description: 'How rights holders can report content to Luma Stream.',
};

export default function DmcaPage() {
  const email = (process.env.SUPPORT_EMAIL || '').trim();
  return (
    <LegalPage title='DMCA / Report Content' updated='December 2026'>
      <p>
        Luma Stream does not host or upload video files; it links to third-party
        services. We respect the rights of content owners and will review valid
        reports promptly.
      </p>
      <h2>How to report</h2>
      <p>
        Send us the following
        {email ? (
          <>
            {' '}
            at <a href={`mailto:${email}`}>{email}</a>
          </>
        ) : (
          <> through the Contact page</>
        )}
        :
      </p>
      <ul>
        <li>Your name and contact details.</li>
        <li>The title of the work and proof that you own or represent it.</li>
        <li>The exact Luma Stream link(s) you want reviewed.</li>
        <li>
          A statement that you are acting in good faith and that the information
          is accurate.
        </li>
      </ul>
      <p>
        You can also use the <a href='/report'>report form</a> to flag a link or
        content.
      </p>
      <h2>What happens next</h2>
      <p>
        After verification we will take the necessary action, such as removing
        or disabling the link, as required by law. Reports without enough
        information may be returned for clarification.
      </p>
    </LegalPage>
  );
}
