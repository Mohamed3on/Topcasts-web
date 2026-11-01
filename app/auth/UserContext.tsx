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

// The signed-in user is loaded in the browser so pages can be served from the
// ISR cache instead of reading auth cookies on every request.
export const UserProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);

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
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: Supabase calls made inside this callback can deadlock.
      setTimeout(() => loadProfile(session?.user.id), 0);
    });
    return () => subscription.unsubscribe();
  }, []);

  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
};

export const useUser: () => User | null = () => useContext(UserContext);
