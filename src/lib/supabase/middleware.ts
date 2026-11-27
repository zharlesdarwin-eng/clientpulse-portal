import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';
import type { Database, Profile, UserRole } from '@/types/database';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Fallback als Supabase nog niet is geconfigureerd (bijv. tijdens build of vroege setup)
  if (!supabaseUrl || !supabaseAnonKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: CookieOptions }>) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // Belangrijk: getUser() triggert een server-side token refresh via auth.users
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  // 1. Niet-ingelogde gebruikers op /portal/* en /admin/* doorsturen naar /login
  if (!user) {
    if (path.startsWith('/portal') || path.startsWith('/admin')) {
      const url = request.nextUrl.clone();
      url.pathname = '/login';
      url.searchParams.set('redirectTo', path);
      return NextResponse.redirect(url);
    }
    return supabaseResponse;
  }

  // 2. Haal profiel en rol op voor ingelogde gebruiker
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle();

  const profile = data as Profile | null;
  const role: UserRole = profile?.role ?? 'client';

  // 3. Ingelogde gebruikers op /login doorverwijzen naar hun dashboard
  if (path === '/login') {
    const url = request.nextUrl.clone();
    url.pathname = role === 'admin' ? '/admin' : '/portal';
    return NextResponse.redirect(url);
  }

  // 4. Client mag niet in /admin/* -> doorsturen naar /portal
  if (role === 'client' && path.startsWith('/admin')) {
    const url = request.nextUrl.clone();
    url.pathname = '/portal';
    return NextResponse.redirect(url);
  }

  // 5. Admin op exact /portal of /portal/ doorsturen naar /admin
  if (role === 'admin' && (path === '/portal' || path === '/portal/')) {
    const url = request.nextUrl.clone();
    url.pathname = '/admin';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
