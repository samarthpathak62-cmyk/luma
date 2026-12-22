import type { Metadata } from 'next';

import LegalPage from '@/components/LegalPage';
import ReportForm from '@/components/ReportForm';

export const metadata: Metadata = {
  title: 'Report content | Luma Stream',
  description:
    'Request a title, report a broken link or copyrighted content, or send feedback.',
};

export default function ReportPage() {
  return (
    <LegalPage title='Report content'>
      <p>
        Use this form to ask for a title, report a broken link, flag copyrighted
        content or just tell us what you think. For copyright, add the exact
        link and proof that the content is yours.
      </p>
      <ReportForm />
    </LegalPage>
  );
}
