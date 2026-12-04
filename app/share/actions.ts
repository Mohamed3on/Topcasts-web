'use server';

import { after } from 'next/server';
import { createClient } from '@/utils/supabase/ssr';
import { cleanUrl, determineType } from '@/app/api/episode/utils';
import {
  lookupEpisodeByUrl,
  processNewEpisode,
  revalidateReviewTags,
  saveReview,
} from '@/app/api/episode/process';
import { ReviewType } from '@/app/api/types';
import { sendTelegramAlert } from '@/utils/telegram';
import { saveReviewInBackground } from './background';

/**
 * Server action for sharing an episode: the manual form, and the iOS Shortcut
 * page (SaveAndRedirect) when the episode isn't stored yet.
 */
export async function shareEpisode(
  url: string,
  rating: ReviewType,
  reviewText?: string,
): Promise<{ id: number; slug: string | null } | { error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Not authenticated' };
  }

  const userId = user.id;
  const cleanedUrl = cleanUrl(url.trim());
  const type = determineType(cleanedUrl);

  if (!type) {
    return { error: 'Unsupported URL, must be Apple, Spotify, or Castro' };
  }

  const existing = await lookupEpisodeByUrl(url);
  if (existing) {
    saveReviewInBackground(existing.id, userId, rating, reviewText);
    return { id: existing.id, slug: existing.slug };
  }

  // New episode: scrape and persist, then save the vote after the response.
  // after() waits on the scrape too, so it still finishes if the page closes
  // mid-scrape (Workers cancel a request once its client leaves).
  const saved = processNewEpisode(type, cleanedUrl);
  after(async () => {
    const episode = await saved.catch(() => null);
    if (!episode) return;
    await saveReview(episode.id, userId, rating, reviewText);
    revalidateReviewTags(episode.id);
  });

  try {
    const { id, slug } = await saved;
    return { id, slug };
  } catch (error) {
    console.error('Error processing episode:', error);
    sendTelegramAlert(
      `⚠️ Processing failed for ${type} URL:\n${cleanedUrl}\n\n${error instanceof Error ? error.message : String(error)}`,
    );
    return { error: 'Error processing episode' };
  }
}
