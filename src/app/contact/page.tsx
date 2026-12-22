import type { Metadata } from 'next';

import DiscordJoinButton from '@/components/DiscordJoinButton';
import LegalPage from '@/components/LegalPage';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact | Luma Stream',
  description: 'Get in touch with Luma Stream.',
};

export default function ContactPage() {
  const email = (process.env.SUPPORT_EMAIL || '').trim();
  return (
    <LegalPage title='Contact'>
      <p>Got a question, an account problem or some feedback? Reach us here.</p>
      <ul>
        {email ? (
          <li>
            Email: <a href={`mailto:${email}`}>{email}</a>
          </li>
        ) : null}
        <li>Discord: join the server with the button below.</li>
      </ul>
      <div>
        <DiscordJoinButton className='inline-flex w-fit' />
      </div>
      <p>
        Want to report something or ask for a title? Use the{' '}
        <a href='/report'>report page</a>.
      </p>
    </LegalPage>
  );
}
