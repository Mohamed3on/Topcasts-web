/**
 * Fills each stored show's description, website and language from its RSS
 * feed, for shows saved before those columns existed. Re-runnable: it skips
 * shows that already have a description. New shows get them on save.
 *
 *   bun scripts/backfill-show-details.ts            Dry run: prints what it would set.
 *   bun scripts/backfill-show-details.ts --apply
 */
import { createClient } from '@supabase/supabase-js';

import { fetchShowDetails } from '../app/api/episode/utils';
import type { Database } from '../app/api/types/supabase';

const APPLY = process.argv.includes('--apply');
const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_KEY!,
  { auth: { autoRefreshToken: false, persistSession: false } },
);

const { data: shows, error } = await supabase
  .from('podcast')
  .select('id, name, rss_feed')
  .not('rss_feed', 'is', null)
  .is('description', null);
if (error) throw error;

let filled = 0;
const queue = [...shows];
await Promise.all(
  Array.from({ length: 6 }, async () => {
    for (let show; (show = queue.shift()); ) {
      const details = await fetchShowDetails(show.rss_feed!);
      if (!details?.description) {
        console.log(`- ${show.id} ${show.name}: no description in feed`);
        continue;
      }
      console.log(
        `+ ${show.id} ${show.name}: ${details.language ?? '?'} ${details.website ?? '-'} "${details.description.slice(0, 60)}…"`,
      );
      if (APPLY) {
        const { error } = await supabase
          .from('podcast')
          .update(details)
          .eq('id', show.id);
        if (error) throw error;
      }
      filled++;
    }
  }),
);
console.log(
  `${APPLY ? 'Filled' : 'Would fill'} ${filled} of ${shows.length} shows.`,
);
