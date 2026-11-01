import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/utils/supabase/middleware';

export async function middleware(request: NextRequest) {
  // Episode URLs are /episode/:id/:slug at most. The page's notFound() is a
  // soft 404 (200) because loading.tsx streams first, so reject deeper
  // crawler-trap paths here with a real 404.
  if (/^\/episode\/[^/]+\/[^/]+\/./.test(request.nextUrl.pathname)) {
    return new NextResponse(null, { status: 404 });
  }
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * Feel free to modify this pattern to include more paths.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
