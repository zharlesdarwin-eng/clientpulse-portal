import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import type { Profile, UserRole } from '@/types/database';

function getSafeOrigin(request: Request): string {
  const url = new URL(request.url);
  const forwardedHost = request.headers.get('x-forwarded-host');
  const forwardedProto = request.headers.get('x-forwarded-proto') || 'https';

  if (forwardedHost) {
    return `${forwardedProto}://${forwardedHost}`;
  }

  return url.origin;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const origin = getSafeOrigin(request);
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
          if (role === 'client' && next.startsWith('/admin')) {
            return NextResponse.redirect(`${origin}/portal`);
          }
          return NextResponse.redirect(`${origin}${next}`);
        }

        return NextResponse.redirect(
          `${origin}${role === 'admin' ? '/admin' : '/portal'}`
        );
      }
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`);
}
