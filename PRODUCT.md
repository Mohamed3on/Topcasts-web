# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **The owner and a small circle of listeners** rate episodes as they listen, often from the phone share sheet (Quick Add / Add episode with an Apple, Spotify or Castro link). For them, Topcasts is a listening log with personal stats.
- **Visitors** browse the best-rated and most-recommended episodes to decide what to listen to next.

## Product Purpose

Surface the podcast episodes worth your time, judged by people rather than by charts or algorithms. Success means a visitor finds an episode they then go and play, and a rater can log a rating in seconds.

## Positioning

Rankings are per episode, not per show, and come from real listeners' likes and dislikes on Topcasts, plus how many people recommended the episode on Twitter.

## Operating Context

- Ratings arrive from phones mid-listen through share links, so mobile is a primary context.
- Each episode links out to Apple Podcasts, Spotify and Castro; Topcasts doesn't play audio itself.
- Pages are mostly cached and public; signed-in users also see their own ratings and stats.

## Capabilities and Constraints

- Entities: podcast (name, author, artwork, genres, platform IDs), episode (title, description, date, duration, artwork), rating (like/dislike plus an optional review), Twitter shares.
- Ranking signal: likes and dislikes come first; the Twitter-share count is a secondary hint.
- Stack: Next.js on Cloudflare Workers (OpenNext), Supabase, Tailwind with shadcn/ui.
- Light theme only for now; dark mode is deliberately out of scope.
- Some podcasts lack an author or genres; layouts must handle missing metadata.

## Evidence on Hand

Real data only: rating counts, Twitter-share counts, artwork pulled from platforms. No testimonials, user counts or press exist; don't invent any.

## Product Principles

1. People's judgment is the product: show who liked an episode before anything else.
2. Get to the listen: every episode surface leads to playing it somewhere.
3. Rating must be effortless, especially on a phone.
4. Artwork is the podcasts' identity, not ours; frame it, don't fight it.
