'use client';

import { useState, useTransition, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import {
  Mail,
  Lock,
  KeyRound,
  Loader2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import type { Profile, UserRole } from '@/types/database';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get('redirectTo') || '/portal';
  const urlError = searchParams.get('error');

  const [authMode, setAuthMode] = useState<'password' | 'magic-link'>('password');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [errorMessage, setErrorMessage] = useState<string | null>(
    urlError === 'auth_callback_failed'
      ? 'De authenticatielink is verlopen of ongeldig. Vraag een nieuwe aan.'
      : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setErrorMessage('Vul zowel uw e-mailadres als wachtwoord in.');
      return;
    }

    startTransition(async () => {
      try {
        const supabase = createClient();
        const { error, data } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          if (error.message.includes('Invalid login credentials')) {
            setErrorMessage('Ongeldig e-mailadres of wachtwoord. Controleer uw gegevens.');
          } else if (error.message.includes('Email not confirmed')) {
            setErrorMessage('Uw e-mailadres is nog niet bevestigd. Controleer uw mailbox.');
          } else if (error.message.includes('rate limit')) {
            setErrorMessage('Te veel inlogpogingen. Wacht even voordat u het opnieuw probeert.');
          } else {
            setErrorMessage(error.message || 'Inloggen mislukt. Probeer het opnieuw.');
          }
          return;
        }

        if (data?.user) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .maybeSingle();

          const profile = profileData as Profile | null;
          const role: UserRole = profile?.role ?? 'client';

          if (redirectTo && redirectTo !== '/login') {
            if (role === 'client' && redirectTo.startsWith('/admin')) {
              router.push('/portal');
            } else {
              router.push(redirectTo);
            }
          } else {
            router.push(role === 'admin' ? '/admin' : '/portal');
          }
          router.refresh();
        }
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Er is een onverwachte fout opgetreden bij het inloggen.'
        );
      }
    });
  };

  const handleMagicLinkLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email) {
      setErrorMessage('Vul uw zakelijke e-mailadres in voor een inloglink.');
      return;
    }

    startTransition(async () => {
      try {
        const supabase = createClient();
        const origin = window.location.origin;
        const callbackUrl = `${origin}/auth/callback?next=${encodeURIComponent(redirectTo)}`;

        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: callbackUrl,
          },
        });

        if (error) {
          if (error.message.includes('rate limit')) {
            setErrorMessage('Te veel verzoeken verstuurd. Wacht even voordat u een nieuwe link aanvraagt.');
          } else {
            setErrorMessage(error.message || 'Kon geen inloglink versturen.');
          }
          return;
        }

        setSuccessMessage(
          `We hebben een beveiligde inloglink gestuurd naar ${email}. Klik op de link in uw e-mail om in te loggen.`
        );
      } catch (err) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : 'Er is een onverwachte fout opgetreden bij het versturen van de inloglink.'
        );
      }
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      {/* Logo & Branding */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="inline-flex items-center justify-center w-11 h-11 rounded-xl bg-blue-700 text-white font-bold text-xl mb-3">
          H
        </div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
          ClientPulse Portal
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Hirschfeld Digital &mdash; B2B Klanten- &amp; Projectbeheer
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 shadow-sm">
          {/* Tabs: Wachtwoord vs Magic Link */}
          <div className="flex rounded-lg bg-slate-100 p-1 mb-6 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setAuthMode('password');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                authMode === 'password'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Wachtwoord
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('magic-link');
                setErrorMessage(null);
                setSuccessMessage(null);
              }}
              className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                authMode === 'magic-link'
                  ? 'bg-white text-slate-900 shadow-sm border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Magic Link
            </button>
          </div>

          {/* Meldingen */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="flex-1">{errorMessage}</div>
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1">{successMessage}</div>
            </div>
          )}

          {/* Formulier: Wachtwoord */}
          {authMode === 'password' ? (
            <form onSubmit={handlePasswordLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Zakelijk E-mailadres
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="naam@bedrijf.nl"
                    className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-slate-700">
                    Wachtwoord
                  </label>
                  <button
                    type="button"
                    onClick={() => setAuthMode('magic-link')}
                    className="text-xs text-blue-700 hover:text-blue-800 font-medium cursor-pointer"
                  >
                    Wachtwoord vergeten?
                  </button>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-4 h-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-16 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-xs text-slate-500 hover:text-slate-900 cursor-pointer"
                  >
                    {showPassword ? 'Verberg' : 'Toon'}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full mt-2 py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Controleren...</span>
                  </>
                ) : (
                  <>
                    <span>Inloggen met Wachtwoord</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            /* Formulier: Magic Link */
            <form onSubmit={handleMagicLinkLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">
                  Zakelijk E-mailadres
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="naam@bedrijf.nl"
                    className="w-full pl-9 pr-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                </div>
                <p className="mt-2 text-xs text-slate-500">
                  U ontvangt direct een eenmalige inloglink via e-mail om veilig in te loggen zonder wachtwoord.
                </p>
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="w-full mt-2 py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Versturen...</span>
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Stuur Magic Link</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* Portfolio Demo Accounts */}
          <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Portfolio Demo Accounts
              </span>
              <span className="text-[10px] text-slate-500">
                1-klik invullen (RBAC test)
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('password');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                  setEmail('klant@studio-utrecht.demo');
                  setPassword('DemoClientPulse2026!');
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 shrink-0">
                  <UserCheck className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">
                    Klant-rol
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    Inkt Hustlers Utrecht
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAuthMode('password');
                  setErrorMessage(null);
                  setSuccessMessage(null);
                  setEmail('admin@hirschfeld.demo');
                  setPassword('DemoClientPulse2026!');
                }}
                className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left transition-colors cursor-pointer group"
              >
                <div className="w-7 h-7 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 group-hover:text-indigo-700 transition-colors">
                    Admin-rol
                  </div>
                  <div className="text-[10px] text-slate-500 truncate">
                    Zeno Hirschfeld
                  </div>
                </div>
              </button>
            </div>
          </div>

          {/* Veiligheidsmededeling */}
          <div className="mt-5 pt-4 border-t border-slate-200 text-center">
            <p className="text-xs text-slate-500">
              Beveiligde SSL-verbinding &bull; Row Level Security via Supabase
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin text-blue-700" />
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
