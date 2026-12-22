import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'DMCA / Report Content | Luma Stream',
  description: 'How to report content on Luma Stream.',
};

export default function DmcaPage() {
  const email = (process.env.SUPPORT_EMAIL || '').trim();
  return (
    <LegalPage title='DMCA / Report Content' updated='December 2026'>
      <p>
        We don&apos;t host or upload videos. We link to players run by other
        websites. If something here is yours and you want it removed, tell us
        and we will look at it quickly.
      </p>
      <h2>How to report</h2>
      <p>
        Send us these details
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
        <li>Your name and how to reach you.</li>
        <li>
          The title, and proof that it is yours (or that you act for the owner).
        </li>
        <li>The exact Luma Stream link(s) you are talking about.</li>
        <li>
          A line saying the details are correct and you are acting in good
          faith.
        </li>
      </ul>
      <p>
        The quickest way is the <a href='/report'>report form</a>.
      </p>
      <h2>What happens next</h2>
      <p>
        We check the report. If it holds up, we remove or disable the link. If
        something is missing, we will write back and ask.
      </p>
    </LegalPage>
  );
}
