import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy | Luma Stream',
  description: 'What Luma Stream collects and why.',
};

export default function PrivacyPage() {
  return (
    <LegalPage title='Privacy Policy' updated='December 2026'>
      <p>
        Here is what we collect and why. Short version: only what the site needs
        to work, and we don&apos;t sell it.
      </p>
      <h2>What we collect</h2>
      <ul>
        <li>
          <strong>Your account:</strong> username, email and a password that is
          stored scrambled (hashed), so we can&apos;t read it. We use these to
          create your account and send the confirmation email.
        </li>
        <li>
          <strong>Your list:</strong> favorites, watch history and settings you
          save, so they follow you to any device.
        </li>
        <li>
          <strong>Technical stuff:</strong> our hosting provider keeps basic
          logs (like IP address and browser) for security. We also use simple
          traffic stats that don&apos;t follow you around the web.
        </li>
      </ul>
      <h2>What we do with it</h2>
      <p>
        Run the site, keep accounts safe, stop abuse and fix things. That&apos;s
        it. We don&apos;t sell your data.
      </p>
      <h2>Other websites</h2>
      <p>
        Videos play inside players from other websites. When you press play,
        they can see your IP address and may set their own cookies, under their
        own rules. Confirmation emails go out through an email service.
      </p>
      <h2>Cookies</h2>
      <p>
        We use one cookie to keep you signed in. The players from other websites
        may use their own.
      </p>
      <h2>Deleting your data</h2>
      <p>
        Want your account and data gone? Ask us on the{' '}
        <a href='/contact'>Contact</a> page.
      </p>
    </LegalPage>
  );
}
