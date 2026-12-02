import { Database } from '@/app/api/types/supabase';
import { createClient } from '@supabase/supabase-js';
import { NextRequest, NextResponse } from 'next/server';

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q')?.trim();
  if (!q || q.length < 2) {
    return NextResponse.json({ results: [], podcasts: [] });
  }

  // LIKE-escape, then quote for PostgREST's or() syntax.
  const pattern = `"%${q.replace(/[\\%_]/g, '\\$&').replace(/["\\]/g, '\\$&')}%"`;
  const [episodes, podcasts] = await Promise.all([
    supabase.rpc('search_episodes_autocomplete', { query: q }),
    supabase
      .from('podcast')
      .select('id, name, artist_name, image_url')
      .or(`name.ilike.${pattern},artist_name.ilike.${pattern}`)
      .limit(20),
  ]);

  if (episodes.error || podcasts.error) {
    return NextResponse.json({ results: [], podcasts: [] }, { status: 500 });
  }

  const lower = q.toLowerCase();
  const rank = (p: { name: string }) =>
    p.name.toLowerCase().startsWith(lower)
      ? 0
      : p.name.toLowerCase().includes(lower)
        ? 1
        : 2;

  return NextResponse.json({
    results: episodes.data,
    podcasts: podcasts.data.sort((a, b) => rank(a) - rank(b)).slice(0, 5),
  });
}
