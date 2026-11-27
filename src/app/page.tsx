import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentUserProfile } from '@/lib/supabase/server';
import { ArrowRight, ShieldCheck, Sparkles, FolderGit2, CheckCircle2 } from 'lucide-react';

export default async function HomePage() {
  // Als er een actieve sessie is, stuur direct door naar de juiste omgeving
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
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-between">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-blue-500/20 text-white font-bold text-xl">
              H
            </div>
            <div>
              <span className="font-semibold text-lg text-white tracking-tight">Hirschfeld Digital</span>
              <span className="ml-2 px-2 py-0.5 text-xs font-medium rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                ClientPulse
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg text-slate-200 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Inloggen
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-500 shadow-md shadow-blue-600/25 transition-all"
            >
              Naar Klantenportaal
              <ArrowRight className="ml-2 w-4 h-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 flex flex-col items-center text-center justify-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-medium mb-8">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Exclusief voor Hirschfeld Digital opdrachtgevers</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl text-balance leading-tight">
          Uw projecten, milestones & bestanden in één helder portaal.
        </h1>

        <p className="mt-6 text-lg sm:text-xl text-slate-400 max-w-2xl text-balance">
          Volg real-time de voortgang van uw webontwikkeling, geef directe feedback op opleveringen en dien nieuwe projectaanvragen in.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-6 py-3.5 text-base font-semibold rounded-xl text-white bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 transition-all group"
          >
            Direct Inloggen in Klantenportaal
            <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Value props */}
        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6 text-left w-full max-w-5xl">
          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur">
            <div className="w-12 h-12 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4">
              <FolderGit2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-white">Transparante Milestones</h3>
            <p className="mt-2 text-sm text-slate-400">
              Zie exact in welke fase uw project verkeert: van intake en development tot review en livegang.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur">
            <div className="w-12 h-12 rounded-xl bg-indigo-600/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-white">Veilige Bestandskluis</h3>
            <p className="mt-2 text-sm text-slate-400">
              Eenvoudig designbestanden, logo&apos;s en documenten uitwisselen via versleutelde storage met Row Level Security.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-slate-800/60 border border-slate-700/60 backdrop-blur">
            <div className="w-12 h-12 rounded-xl bg-emerald-600/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-white">Strakke Intake & Goedkeuring</h3>
            <p className="mt-2 text-sm text-slate-400">
              Dien binnen enkele minuten een nieuwe projectaanvraag in met gewenst budget en deadline.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 py-6 text-center text-xs text-slate-500">
        <p>&copy; {new Date().getFullYear()} Hirschfeld Digital &mdash; Alle rechten voorbehouden.</p>
      </footer>
    </div>
  );
}
