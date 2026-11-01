'use client';
import { Button } from '@/components/ui/button';
import { supabase } from '@/utils/supabase/client';
import { LogOutIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function LogOut() {
  const router = useRouter();
  const logout = async () => {
    // This device only; the refresh, without the session cookie, lands on the
    // cached page.
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) {
      console.error('Error logging out:', error);
      return;
    }
    router.refresh();
  };

  return (
    <form action={logout}>
      <Button variant={'link'} className="flex gap-2">
        <LogOutIcon className="h-5 w-5" />
        <span>Log Out</span>
      </Button>
    </form>
  );
}
