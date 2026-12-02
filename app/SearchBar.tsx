'use client';

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { DialogTitle } from '@/components/ui/dialog';
import { SearchIcon } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type Episode = {
  id: number;
  episode_name: string;
  podcast_name: string;
  image_url: string | null;
  slug: string;
};
type Podcast = {
  id: number;
  name: string;
  artist_name: string | null;
  image_url: string | null;
};

function Thumb({ src }: { src: string | null }) {
  return src ? (
    <Image
      src={src}
      alt=""
      width={32}
      height={32}
      className="h-8 w-8 shrink-0 rounded"
    />
  ) : (
    <div className="h-8 w-8 shrink-0 rounded bg-muted" />
  );
}

export default function SearchBar() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [data, setData] = useState<{
    q: string;
    episodes: Episode[];
    podcasts: Podcast[];
  }>({ q: '', episodes: [], podcasts: [] });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search/autocomplete?q=${encodeURIComponent(q)}`,
          { signal: controller.signal },
        );
        const json = await res.json();
        setData({
          q,
          episodes: json.results ?? [],
          podcasts: json.podcasts ?? [],
        });
      } catch {
        // aborted or network error — ignore
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const go = (href: string) => {
    setOpen(false);
    setQuery('');
    router.push(href);
  };

  const q = query.trim();
  // Keep the last results on screen while the next query loads.
  const episodes = q.length >= 2 ? data.episodes : [];
  const podcasts = q.length >= 2 ? data.podcasts : [];
  const loading = data.q !== q;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search podcasts and episodes"
        className="flex h-10 shrink-0 items-center gap-2 rounded-md border border-input bg-background px-3 text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:w-56 xl:w-80"
      >
        <SearchIcon size={16} />
        <span className="hidden md:inline">Search podcasts & episodes</span>
        <kbd className="ml-auto hidden rounded border bg-muted px-1.5 font-mono text-xs md:inline">
          ⌘K
        </kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} shouldFilter={false}>
        <DialogTitle className="sr-only">Search</DialogTitle>
        <CommandInput
          placeholder="Search podcasts & episodes…"
          value={query}
          onValueChange={setQuery}
        />
        <CommandList className="max-h-[min(60vh,420px)] [scrollbar-color:hsl(var(--primary)/0.4)_transparent] [scrollbar-width:thin]">
          {q.length >= 2 && !loading && (
            <CommandEmpty>No results for “{q}”.</CommandEmpty>
          )}
          {podcasts.length > 0 && (
            <CommandGroup heading="Podcasts">
              {podcasts.map((p) => (
                <CommandItem
                  key={p.id}
                  value={`podcast-${p.id}`}
                  onSelect={() => go(`/podcast/${p.id}`)}
                  className="gap-3"
                >
                  <Thumb src={p.image_url} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{p.name}</p>
                    {p.artist_name && (
                      <p className="truncate text-xs text-muted-foreground">
                        {p.artist_name}
                      </p>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {episodes.length > 0 && (
            <CommandGroup heading="Episodes">
              {episodes.map((e) => (
                <CommandItem
                  key={e.id}
                  value={`episode-${e.id}`}
                  onSelect={() => go(`/episode/${e.id}/${e.slug}`)}
                  className="gap-3"
                >
                  <Thumb src={e.image_url} />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{e.episode_name}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {e.podcast_name}
                    </p>
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
          {q && (podcasts.length > 0 || episodes.length > 0) && (
            <CommandGroup>
              <CommandItem
                value="search-all"
                onSelect={() => go(`/search?q=${encodeURIComponent(q)}`)}
              >
                <SearchIcon />
                Search all episodes for “{q}”
              </CommandItem>
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </>
  );
}
