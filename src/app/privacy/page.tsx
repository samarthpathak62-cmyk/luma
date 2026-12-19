import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy – Luma Stream',
  description: 'What data Luma Stream collects and how it is used.',
};

export default function PrivacyPage() {
  return (
    <LegalPage title='Privacy Policy' updated='December 2026'>
      <p>
        This page explains what information Luma Stream collects and why. It is
        a general notice, not legal advice.
      </p>
      <h2>Information we collect</h2>
      <ul>
        <li>
          <strong>Account data:</strong> username, email address and a hashed
          password, used to create and secure your account and send the
          confirmation email.
        </li>
        <li>
          <strong>Library data:</strong> favorites, watch history and
          preferences you save, so they sync to your account.
        </li>
        <li>
          <strong>Technical data:</strong> basic request logs (such as IP
          address and browser type) kept by our hosting provider for security
          and reliability, and optional privacy-friendly traffic statistics.
        </li>
      </ul>
      <h2>How we use it</h2>
      <p>
        To run the site, secure accounts, prevent abuse and improve the service.
        We do not sell your personal data.
      </p>
      <h2>Third parties</h2>
      <p>
        Video players are embedded from third-party services. When you press
        play, those services may receive your IP address and set their own
        cookies under their own policies. Email delivery is handled by an email
        provider.
      </p>
      <h2>Cookies</h2>
      <p>
        We use a sign-in cookie to keep you logged in. Third-party players may
        use their own cookies.
      </p>
      <h2>Your choices</h2>
      <p>
        You can ask us to delete your account and data from the{' '}
        <a href='/contact'>Contact</a> page.
      </p>
    </LegalPage>
  );
}
