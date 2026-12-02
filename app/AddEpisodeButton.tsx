'use client';
import { AddEpisodeDrawer } from '@/app/AddEpisodeDrawer';
import { useUser } from '@/app/auth/UserContext';

import { Button, ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import React, { Suspense, useCallback } from 'react';

type AddEpisodeButtonProps = {
  children?: React.ReactNode;
  openIfQueryParamExists?: string;
  variant?: ButtonProps['variant'];
  className?: string;
};

const AddEpisodeButtonInner = ({
  children,
  openIfQueryParamExists,
  variant = 'link',
  className,
}: AddEpisodeButtonProps) => {
  const user = useUser();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const createQueryString = useCallback(
    (name: string, value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      params.set(name, value);

      return params.toString();
    },
    [searchParams],
  );
  const href = user
    ? `${pathname}?${createQueryString('modal', 'add-episode')}`
    : `/login?${createQueryString('redirect', pathname)}`;

  return user ? (
    <AddEpisodeDrawer openIfQueryParamExists={openIfQueryParamExists}>
      <Button asChild variant={variant}>
        <Link
          href={href}
          className={cn('flex items-center justify-start gap-1', className)}
        >
          {children}
        </Link>
      </Button>
    </AddEpisodeDrawer>
  ) : (
    <Button asChild variant={variant}>
      <Link
        href={href}
        rel="nofollow"
        prefetch={false}
        className={cn('flex items-center justify-start gap-1', className)}
      >
        {children}
      </Link>
    </Button>
  );
};

// useSearchParams needs a Suspense boundary so cached (ISR) pages can still be
// prerendered; the fallback keeps the button's layout until it hydrates.
const AddEpisodeButton = (props: AddEpisodeButtonProps) => (
  <Suspense
    fallback={
      <Button asChild variant={props.variant ?? 'link'}>
        <span
          className={cn(
            'flex items-center justify-start gap-1',
            props.className,
          )}
        >
          {props.children}
        </span>
      </Button>
    }
  >
    <AddEpisodeButtonInner {...props} />
  </Suspense>
);

export default AddEpisodeButton;
