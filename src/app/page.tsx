import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUserProfile } from '@/lib/supabase/server';
import { ArrowRight, ShieldCheck, FolderGit2, CheckCircle2 } from 'lucide-react';

export default async function HomePage() {
  try {
    const { user, profile } = await getCurrentUserProfile();
    if (user && profile) {
      if (profile.role === 'admin') {
        redirect('/admin');
      } else {
        redirect('/portal');
      }
    }
  } catch {
    // Supabase niet geconfigureerd of sessie ongeldig -> toon landingspagina
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-700 flex items-center justify-center text-white font-bold text-sm">
              H
            </div>
            <div>
              <span className="font-semibold text-base text-slate-900 tracking-tight">
                Hirschfeld Digital
              </span>
              <span className="ml-2 px-2 py-0.5 text-[11px] font-medium rounded-lg bg-blue-50 text-blue-700 border border-blue-200">
                ClientPulse
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Inloggen
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-medium rounded-lg text-white bg-blue-700 hover:bg-blue-800 transition-colors"
            >
              Naar Klantenportaal
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 flex flex-col items-center text-center justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white border border-slate-200 text-slate-600 text-xs font-medium mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-700" />
          <span>Exclusief voor Hirschfeld Digital opdrachtgevers</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 max-w-3xl text-balance leading-tight">
          Uw projecten, milestones &amp; bestanden in één helder portaal.
        </h1>

        <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl text-balance">
          Volg real-time de voortgang van uw webontwikkeling, geef directe goedkeuring op opleveringen en dien nieuwe project-intakes in.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium rounded-lg text-white bg-blue-700 hover:bg-blue-800 transition-colors"
          >
            Direct Inloggen in Klantenportaal
            <ArrowRight className="ml-2 w-4 h-4" />
          </Link>
        </div>

        {/* Value props */}
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-5 text-left w-full">
          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700 mb-4">
              <FolderGit2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Transparante Milestones
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Zie exact in welke fase uw project verkeert: van intake en development tot review en livegang.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Veilige Bestandskluis
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Eenvoudig designbestanden, logo&apos;s en documenten uitwisselen via privé storage met 60s Signed URLs.
            </p>
          </div>

          <div className="p-6 rounded-xl bg-white border border-slate-200">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-4">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Strakke Intake &amp; Goedkeuring
            </h3>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              Dien binnen enkele minuten een gestructureerde project-intake in met gewenst budget en deadline.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Hirschfeld Digital &mdash; Alle rechten voorbehouden.</p>
      </footer>
    </div>
  );
}
