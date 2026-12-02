---
version: 1
slug: "app-podcast-id-page-tsx"
primary_target: "app/podcast/[id]/page.tsx"
related_targets: ["app/episodes/EpisodeCard.tsx"]
---

# Podcast page + episode cards

Scope: app/podcast/[id] (page + PodcastEpisodes) and the shared episode card (app/episodes/EpisodeCard.tsx, SkeletonEpisodeCard). Mode: Operate (browse and decide what to play). Light theme only; inherits the app's Geist + shadcn slate/blue tokens.

Audience and task: visitors deciding which episode of a show to play; raters checking and changing their verdicts. Data truth: nearly every episode has exactly one rating (4 raters total), so verdicts and names, never percentages.

## Direction contract

THESIS: A show's page is its track record: one verdict tick per rated episode, then the ranked episodes with who liked them. Refuses the category default of a giant artwork column beside an unranked card list.
OWN-WORLD: White ground, slate-900 ink, slate-500 meta, green-600 liked, red-500 disliked, blue (the app primary) only for the primary Listen action, links and focus. Geist throughout, tabular figures for ranks and counts. Hairline row dividers instead of boxed cards.
STORY: Visitor sees what the show is and how its episodes fared, scans the ranked list, opens or plays one; a rater toggles like/dislike inline.
FIRST VIEWPORT: Compact header (176px art left, h1 title, author, genre pills, primary Listen button + other platforms), the verdict strip beneath at full content width with a liked/disliked/total summary, then "Top episodes" numbered rows (rank, title, date · duration, verdict with avatar, tweets). Mobile: 96px art beside title, strip wraps.
FORM: Verdict strip, position 4 of 7 on the ranked list; seed: bedae283fb2fc603.
Signature move: the verdict strip, each tick a link to its episode, hover/focus naming it.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
