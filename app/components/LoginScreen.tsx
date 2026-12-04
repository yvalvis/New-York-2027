import React, { useState } from 'react';
import { NYC_LOGIN_IMAGE } from '../constants';
import type { AppSettings, CountdownState } from '../types';
import { CountdownGrid } from './CountdownGrid';
import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  PlaneIcon,
  ShieldCheckIcon,
} from './Icons';

interface LoginScreenProps {
  settings: AppSettings;
  countdown: CountdownState;
  email: string;
  password: string;
  authError: string;
  isSubmitting: boolean;
  hasSupabaseConfig: boolean;
  onEmailChange: (value: string) => void;
  onPasswordChange: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function LoginScreen({
  settings,
  countdown,
  email,
  password,
  authError,
  isSubmitting,
  hasSupabaseConfig,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}: LoginScreenProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden bg-[#070b14] text-white"
      style={{
        backgroundImage: `linear-gradient(135deg, rgba(7, 11, 20, 0.88) 0%, rgba(12, 22, 42, 0.72) 50%, rgba(7, 11, 20, 0.94) 100%), url('${NYC_LOGIN_IMAGE}')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Subtle ambient gold & sky glow */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-amber-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-500/15 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-5 py-10 sm:px-8 lg:flex-row lg:items-center lg:justify-between lg:gap-14">
        {/* Left: Editorial NYC Welcome & Countdown */}
        <div className="max-w-xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/35 bg-amber-400/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-amber-200 backdrop-blur-md">
            <PlaneIcon className="h-3.5 w-3.5 text-amber-300" />
            <span>{settings.date_badge}</span>
          </div>

          <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-5xl sm:leading-[1.08]">
            {settings.site_title}
          </h1>

          <p className="mt-3.5 text-sm leading-relaxed text-slate-200/90 sm:text-base">
            Αθήνα (ATH) <span className="mx-1 text-amber-300">✈</span> Νέα Υόρκη (EWR) • 5 Ταξιδιώτες • 8 Ημέρες στο Manhattan.
            Όλα τα εισιτήρια, το ημερήσιο πρόγραμμα, οι μετακινήσεις και οι ιδέες μας σε έναν ιδιωτικό χώρο.
          </p>

          <div className="mt-6">
            <div className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.18em] text-slate-300/80">
              Αντίστροφη μέτρηση απογείωσης
            </div>
            <CountdownGrid countdown={countdown} showSeconds />
          </div>

          <div className="mt-6 hidden items-center gap-2 text-xs text-slate-300/80 sm:inline-flex">
            <ShieldCheckIcon className="h-4 w-4 text-emerald-400" />
            <span>Προστατευμένη πρόσβαση με Supabase Authentication</span>
          </div>
        </div>

        {/* Right: Glassmorphism Login Card */}
        <div className="mt-8 w-full max-w-md lg:mt-0">
          <form
            onSubmit={onSubmit}
            className="rounded-3xl border border-white/15 bg-slate-950/75 p-6 shadow-2xl backdrop-blur-2xl sm:p-8"
          >
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-200">
                <LockIcon className="h-3.5 w-3.5 text-amber-300" />
                <span>Private Family Portal</span>
              </div>
              <span className="font-mono text-xs font-semibold text-slate-400">
                ELQW4T
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-white">
              Είσοδος στο Portal
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:text-sm">
              Συνδέσου με το email και τον κωδικό σου για να δεις τα εισιτήρια και τα προσωπικά στοιχεία της οικογένειας.
            </p>

            {!hasSupabaseConfig && (
              <div className="mt-4 rounded-2xl border border-amber-500/40 bg-amber-500/15 px-3.5 py-2.5 text-xs text-amber-200">
                Λείπουν οι μεταβλητές περιβάλλοντος Supabase (`NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`).
              </div>
            )}

            {authError && (
              <div
                role="alert"
                className="mt-4 rounded-2xl border border-rose-500/40 bg-rose-500/15 px-3.5 py-2.5 text-xs font-medium text-rose-200"
              >
                {authError}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Email
                </label>
                <div className="relative">
                  <MailIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => onEmailChange(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full rounded-xl border border-white/15 bg-slate-900/90 py-3 pl-10 pr-4 text-base text-white placeholder-slate-500 outline-none transition focus:border-amber-300/70 focus:ring-2 focus:ring-amber-300/20"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  Κωδικός πρόσβασης
                </label>
                <div className="relative">
                  <LockIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => onPasswordChange(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-white/15 bg-slate-900/90 py-3 pl-10 pr-11 text-base text-white placeholder-slate-500 outline-none transition focus:border-amber-300/70 focus:ring-2 focus:ring-amber-300/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Απόκρυψη κωδικού' : 'Εμφάνιση κωδικού'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:text-white"
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4" />
                    ) : (
                      <EyeIcon className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || !hasSupabaseConfig}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-500 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:brightness-105 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <span>{isSubmitting ? 'Σύνδεση...' : 'Είσοδος στο Ταξίδι'}</span>
                {!isSubmitting && <span aria-hidden="true">→</span>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
