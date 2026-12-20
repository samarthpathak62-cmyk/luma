import type { Metadata } from 'next';

import { FAQ_ITEMS } from '@/lib/faq';

import LegalPage from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'FAQ – Luma Stream',
  description:
    'Answers to common questions about Luma Stream: accounts, languages, servers, cookies and reporting content.',
};

export default function FaqPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQ_ITEMS.map(([q, a]) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  };
  return (
    <LegalPage title='Frequently asked questions'>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {FAQ_ITEMS.map(([q, a]) => (
        <div key={q}>
          <h2>{q}</h2>
          <p>{a}</p>
        </div>
      ))}
    </LegalPage>
  );
}
