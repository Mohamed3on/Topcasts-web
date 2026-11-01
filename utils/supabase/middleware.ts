import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Refreshes an expired session, then builds the response with `respond`, by
 * default a pass-through. The response is built after the refresh so a
 * rewrite forwards the new cookies to the page that renders with them.
 */
export async function updateSession(
  request: NextRequest,
  respond: () => NextResponse = () => NextResponse.next({ request }),
) {
  const refreshed: { name: string; value: string; options: CookieOptions }[] =
    [];
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            request.cookies.set(name, value);
            refreshed.push({ name, value, options });
          });
        },
      },
    },
  );

  await supabase.auth.getUser();

  const response = respond();
  refreshed.forEach(({ name, value, options }) =>
    response.cookies.set(name, value, options),
  );
  return response;
}
