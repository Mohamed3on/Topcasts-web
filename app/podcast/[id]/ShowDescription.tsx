'use client';

import { useId, useLayoutEffect, useRef, useState } from 'react';

/** The show's description, clamped to three lines until "more" opens it. */
export function ShowDescription({ text }: { text: string }) {
  const id = useId();
  const ref = useRef<HTMLParagraphElement>(null);
  const [clamped, setClamped] = useState(false);
  const [open, setOpen] = useState(false);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setClamped(el.scrollHeight > el.clientHeight + 1);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="relative mt-6 max-w-prose text-pretty text-muted-foreground">
      <p id={id} ref={ref} className={open ? '' : 'line-clamp-3'}>
        {text}
      </p>
      {(clamped || open) && (
        <span
          className={
            open
              ? 'mt-1 block'
              : 'absolute bottom-0 right-0 bg-[linear-gradient(to_right,transparent,hsl(var(--background))_2rem)] pl-8'
          }
        >
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            onClick={() => setOpen(!open)}
            className="relative rounded-sm font-medium text-primary underline-offset-4 after:absolute after:-inset-2.5 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {open ? 'Less' : 'More'}
          </button>
        </span>
      )}
    </div>
  );
}
