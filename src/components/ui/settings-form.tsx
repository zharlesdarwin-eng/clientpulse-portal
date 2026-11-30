'use client';

import { useActionState, useEffect, useRef } from 'react';
import {
  updateProfileAction,
  updatePasswordAction,
} from '@/app/actions/profile';
import type { ActionState } from '@/app/actions/projects';
import { Button } from '@/components/ui/button';
import {
  User,
  Building2,
  Lock,
  CheckCircle2,
  AlertCircle,
  Save,
} from 'lucide-react';
import type { Profile } from '@/types/database';

interface SettingsFormProps {
  profile: Profile;
}

const initialState: ActionState = { success: false };

export function SettingsForm({ profile }: SettingsFormProps) {
  const passwordFormRef = useRef<HTMLFormElement>(null);

  const [profileState, profileAction, isProfilePending] = useActionState(
    updateProfileAction,
    initialState
  );
  const [passwordState, passwordAction, isPasswordPending] = useActionState(
    updatePasswordAction,
    initialState
  );

  useEffect(() => {
    if (passwordState.success) {
      passwordFormRef.current?.reset();
    }
  }, [passwordState]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Profiel & Bedrijfsgegevens */}
      <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-5">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-9 h-9 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-700">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Profiel &amp; Bedrijfsgegevens
            </h2>
            <p className="text-xs text-slate-600">
              Deze gegevens worden gebruikt voor facturatie en communicatie.
            </p>
          </div>
        </div>

        <form action={profileAction} className="space-y-4">
          {profileState.error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{profileState.error}</span>
            </div>
          )}

          {profileState.success && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Profielgegevens succesvol opgeslagen.</span>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              E-mailadres
            </label>
            <input
              type="email"
              value={profile.email}
              disabled
              className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-sm cursor-not-allowed"
            />
          </div>

          <div>
            <label
              htmlFor="full_name"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Volledige naam *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
              <input
                id="full_name"
                name="full_name"
                type="text"
                required
                minLength={2}
                defaultValue={profile.full_name}
                className="w-full pl-10 pr-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>
            {profileState.fieldErrors?.full_name && (
              <p className="mt-1 text-xs text-red-600">
                {profileState.fieldErrors.full_name[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="company_name"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Bedrijfsnaam
            </label>
            <input
              id="company_name"
              name="company_name"
              type="text"
              defaultValue={profile.company_name ?? ''}
              placeholder="bijv. Studio Utrecht B.V."
              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="kvk_number"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                KvK-nummer
              </label>
              <input
                id="kvk_number"
                name="kvk_number"
                type="text"
                defaultValue={profile.kvk_number ?? ''}
                placeholder="12345678"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>

            <div>
              <label
                htmlFor="vat_number"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                BTW-nummer
              </label>
              <input
                id="vat_number"
                name="vat_number"
                type="text"
                defaultValue={profile.vat_number ?? ''}
                placeholder="NL123456789B01"
                className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
              />
            </div>
          </div>

          <div className="pt-2">
            <Button type="submit" isLoading={isProfilePending}>
              <Save className="w-4 h-4 mr-2" />
              <span>Opslaan</span>
            </Button>
          </div>
        </form>
      </div>

      {/* Wachtwoord wijzigen */}
      <div className="p-6 rounded-xl bg-white border border-slate-200 space-y-5 self-start">
        <div className="flex items-center gap-3 pb-4 border-b border-slate-200">
          <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700">
            <Lock className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Beveiliging &amp; Wachtwoord
            </h2>
            <p className="text-xs text-slate-600">
              Stel een nieuw sterk wachtwoord in voor uw account.
            </p>
          </div>
        </div>

        <form ref={passwordFormRef} action={passwordAction} className="space-y-4">
          {passwordState.error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{passwordState.error}</span>
            </div>
          )}

          {passwordState.success && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Wachtwoord succesvol gewijzigd.</span>
            </div>
          )}

          <div>
            <label
              htmlFor="password"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Nieuw wachtwoord *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={8}
              placeholder="Minimaal 8 tekens"
              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
            {passwordState.fieldErrors?.password && (
              <p className="mt-1 text-xs text-red-600">
                {passwordState.fieldErrors.password[0]}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Bevestig nieuw wachtwoord *
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              required
              minLength={8}
              placeholder="Herhaal wachtwoord"
              className="w-full px-3.5 py-2 bg-white border border-slate-200 rounded-lg text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
            {passwordState.fieldErrors?.confirmPassword && (
              <p className="mt-1 text-xs text-red-600">
                {passwordState.fieldErrors.confirmPassword[0]}
              </p>
            )}
          </div>

          <div className="pt-2">
            <Button type="submit" variant="secondary" isLoading={isPasswordPending}>
              <Lock className="w-4 h-4 mr-2" />
              <span>Wachtwoord Bijwerken</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
