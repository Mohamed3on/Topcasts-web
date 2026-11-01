import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';
import {
  hasSession,
  isPersonalizedPath,
  personalizedPath,
} from '@/utils/personalizedRoute';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const cookieNames = request.cookies.getAll().map(({ name }) => name);

  // Episode URLs are /episode/:id/:slug at most. The page's notFound() is a
  // soft 404 (200) because loading.tsx streams first, so reject deeper
  // crawler-trap paths here with a real 404. The mirror's URL isn't public.
  if (
    /^\/episode\/[^/]+\/[^/]+\/./.test(pathname) ||
    isPersonalizedPath(pathname)
  ) {
    return new NextResponse(null, { status: 404 });
  }

  const respond = () => {
    // A signed-in visitor gets the dynamic mirror, rendered with their user;
    // everyone else the cached page. This runs for RSC and prefetch requests
    // too, so client navigations pick the same tree.
    const mirror = personalizedPath({ pathname, cookieNames });
    if (!mirror) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = mirror;
    return NextResponse.rewrite(url, { request });
  };

  // Anonymous requests skip Supabase.
  return hasSession(cookieNames) ? updateSession(request, respond) : respond();
}
