import type { Metadata } from 'next';

import DiscordJoinButton from '@/components/DiscordJoinButton';
import LegalPage from '@/components/LegalPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact – Luma Stream',
  description: 'How to contact the Luma Stream team.',
};

export default function ContactPage() {
  const email = (process.env.SUPPORT_EMAIL || '').trim();
  return (
    <LegalPage title='Contact'>
      <p>Questions, account problems or feedback? Reach us here:</p>
      <ul>
        {email ? (
          <li>
            Email: <a href={`mailto:${email}`}>{email}</a>
          </li>
        ) : null}
        <li>Discord: use the button below to join our community server.</li>
      </ul>
      <div>
        <DiscordJoinButton className='inline-flex w-fit' />
      </div>
      <p>
        To report content or request removal, see{' '}
        <a href='/dmca'>DMCA / Report content</a>.
      </p>
    </LegalPage>
  );
}
