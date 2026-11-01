import { describe, expect, test } from 'bun:test';
import { personalizedPath } from '@/utils/personalizedRoute';

const route = (pathname: string, cookieNames: string[] = []) =>
  personalizedPath({ pathname, cookieNames });

describe('personalizedPath', () => {
  // Anonymous visitors must keep the cached pages
  test('no session stays on the cached page', () => {
    expect(route('/')).toBeNull();
    expect(
      route('/episode/885/slug', ['ph_posthog', 'cf_clearance']),
    ).toBeNull();
  });

  test('a session renders the mirror of every cached page', () => {
    expect(route('/', ['sb-ref-auth-token'])).toBe('/personalized');
    expect(route('/episode/885', ['sb-ref-auth-token.0'])).toBe(
      '/personalized/episode/885',
    );
    expect(route('/episode/885/slug', ['sb-ref-auth-token'])).toBe(
      '/personalized/episode/885/slug',
    );
    expect(route('/genre/Business', ['sb-ref-auth-token'])).toBe(
      '/personalized/genre/Business',
    );
    expect(route('/share/setup', ['sb-ref-auth-token'])).toBe(
      '/personalized/share/setup',
    );
  });

  // The PKCE verifier is set before sign-in completes; it is not a session
  test('other cookies and dynamic routes are left alone', () => {
    expect(route('/', ['sb-ref-auth-token-code-verifier'])).toBeNull();
    expect(route('/episodes', ['sb-ref-auth-token'])).toBeNull();
    expect(route('/api/episode', ['sb-ref-auth-token'])).toBeNull();
    expect(route('/share', ['sb-ref-auth-token'])).toBeNull();
  });
});
