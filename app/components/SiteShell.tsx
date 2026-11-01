import Header from '@/app/Header';
import { User, UserProvider } from '@/app/auth/UserContext';
import { getSessionProfile } from '@/utils/supabase/session';
import Link from 'next/link';
import { Toaster } from 'sonner';

/**
 * The site's chrome and user provider. Without `user` (the cached tree) the
 * provider starts signed out; with it (pages rendered per request) it starts
 * from what the server read, so the header is right on first paint.
 */
export function SiteShell({
  user,
  children,
}: {
  user?: User | null;
  children: React.ReactNode;
}) {
  return (
    <>
      <main>
        <UserProvider initialUser={user}>
          <Header />
          {children}

          <Toaster closeButton richColors />
        </UserProvider>
      </main>
      <div className="flex h-16 items-center justify-center border-t border-gray-200 bg-background">
        <p className="text-center text-sm text-gray-400">
          Made by{' '}
          <Link
            className="font-semibold text-gray-800 hover:underline"
            href="https://twitter.com/mohamed3on"
          >
            Mohamed
          </Link>
        </p>
      </div>
    </>
  );
}

/** The shell with the signed-in user read on the server, for per-request layouts. */
export async function SessionShell({
  children,
}: {
  children: React.ReactNode;
}) {
  return <SiteShell user={await getSessionProfile()}>{children}</SiteShell>;
}
