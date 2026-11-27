import { redirect } from 'next/navigation';
import { getCurrentUserProfile } from '@/lib/supabase/server';
import { SettingsForm } from '@/components/ui/settings-form';

export default async function SettingsPage() {
  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) {
    redirect('/login');
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="pb-6 border-b border-slate-800">
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Account &amp; Bedrijfsinstellingen
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Beheer uw persoonlijke gegevens, bedrijfsinformatie en wachtwoord.
        </p>
      </div>

      <SettingsForm profile={profile} />
    </div>
  );
}
