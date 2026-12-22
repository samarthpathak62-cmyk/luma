import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';
import ReportForm from '@/components/ReportForm';

export const metadata: Metadata = {
  title: 'Report content – Luma Stream',
  description:
    'Report copyrighted content, a broken link or send feedback to Luma Stream.',
};

export default function ReportPage() {
  return (
    <LegalPage title='Report content'>
      <p>
        Use this form to request a title, report copyrighted content or a broken
        link, or to send feedback. For copyright reports include the exact link and, if you are
        the rights holder, proof of ownership.
      </p>
      <ReportForm />
    </LegalPage>
  );
}
