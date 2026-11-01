import { SessionShell } from '@/app/components/SiteShell';

// The mirror of the cached (site) tree for visitors with a Supabase session
// (see utils/personalizedRoute.ts). It renders per request with their user, so
// the HTML is right on first paint, and is never cached.
export const dynamic = 'force-dynamic';

export default SessionShell;
