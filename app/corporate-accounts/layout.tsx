import type { Metadata } from 'next';
import { getSiteUrl } from '@/lib/site';
import { ogDefaults } from '@/lib/og';

export const metadata: Metadata = {
  title: 'Corporate Car Service NYC | Business Accounts',
  description:
    'Corporate black car accounts for NYC businesses: monthly invoicing, a dedicated coordinator, executive roadshows, and flat-rate airport transfers. 24/7.',
  alternates: { canonical: `${getSiteUrl()}/corporate-accounts` },
  openGraph: { ...ogDefaults, url: `${getSiteUrl()}/corporate-accounts` },
  robots: { index: true, follow: true },
};

export default function CorporateAccountsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
