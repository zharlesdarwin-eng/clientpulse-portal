import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Profile, UserRole } from '@/types/database';

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get('code');
  const next = searchParams.get('next');

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        const profile = data as Profile | null;
        const role: UserRole = profile?.role ?? 'client';

        if (next && next.startsWith('/') && !next.startsWith('//')) {
          // Als de gebruiker client is, mag hij niet naar /admin
          if (role === 'client' && next.startsWith('/admin')) {
            return NextResponse.redirect(`${origin}/portal`);
          }
          return NextResponse.redirect(`${origin}${next}`);
        }

        return NextResponse.redirect(`${origin}${role === 'admin' ? '/admin' : '/portal'}`);
      }
    }
  }

  // Terugsturen naar login met een duidelijke foutmelding bij mislukte token-uitwisseling
  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
