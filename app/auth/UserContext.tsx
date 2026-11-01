'use client';

import { supabase } from '@/utils/supabase/client';
import { createContext, useContext, useEffect, useState } from 'react';

export type User = {
  avatar_url: string | null;
  email: string;
  id: string;
  name: string | null;
  updated_at: string | null;
  username: string;
  website: string | null;
};
const UserContext = createContext<User | null>(null);

// `initialUser` comes from the server on pages that render per request, so the
// header is right on first paint. Cached pages only serve visitors without a
// session cookie, who start signed out; the browser checks once in case one
// was set since.
export const UserProvider = ({
  initialUser,
  children,
}: {
  initialUser?: User | null;
  children: React.ReactNode;
}) => {
  const [user, setUser] = useState<User | null>(initialUser ?? null);
  const fromServer = initialUser !== undefined;

  useEffect(() => {
    const loadProfile = async (userId?: string) => {
      if (!userId) return setUser(null);
      const { data } = await supabase
        .from('profiles')
        .select()
        .eq('id', userId)
        .single();
      setUser(data);
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' && fromServer) return;
      // Defer: Supabase calls made inside this callback can deadlock.
      setTimeout(() => loadProfile(session?.user.id), 0);
    });
    return () => subscription.unsubscribe();
  }, [fromServer]);

  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
};

export const useUser: () => User | null = () => useContext(UserContext);
