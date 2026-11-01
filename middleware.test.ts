import { beforeEach, expect, test } from 'bun:test';
import { NextRequest } from 'next/server';
import { middleware } from '@/middleware';

beforeEach(() => {
  process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://test.supabase.co';
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';
});

const run = (path: string, cookie?: string) =>
  middleware(
    new NextRequest(`http://localhost:3000${path}`, {
      headers: cookie ? { cookie } : {},
    }),
  );

// The cached pages are only for anonymous visitors: a session must never get
// them (RSC and prefetch requests included), and nobody may reach the mirror
// by its own URL.
test('a session renders the personalized mirror, anonymous the cached page', async () => {
  const rewrite = async (path: string, cookie?: string) =>
    (await run(path, cookie)).headers.get('x-middleware-rewrite');

  expect(await rewrite('/episode/885/slug')).toBeNull();
  expect(await rewrite('/episode/885?_rsc=abc', 'sb-ref-auth-token=x')).toBe(
    'http://localhost:3000/personalized/episode/885?_rsc=abc',
  );
  expect(await rewrite('/', 'sb-ref-auth-token.0=x')).toBe(
    'http://localhost:3000/personalized',
  );
  expect(await rewrite('/episodes', 'sb-ref-auth-token=x')).toBeNull();
});

test('the mirror URL and deep episode paths are 404s', async () => {
  expect((await run('/personalized')).status).toBe(404);
  expect((await run('/personalized/episode/885')).status).toBe(404);
  expect((await run('/episode/3841/ExpressVPN.com/ROGAN')).status).toBe(404);
  expect((await run('/episode/3841/slug')).status).toBe(200);
});
