import { SiteShell } from '@/app/components/SiteShell';

/**
 * The cached tree: no cookies or session read, so its pages are ISR. Middleware
 * sends visitors with a Supabase session to the personalized mirror instead
 * (utils/personalizedRoute.ts).
 */
export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteShell>{children}</SiteShell>;
}
