import React, { useState } from 'react';
import { GraduationCap, Building2, Shield, ChevronRight, X, Zap, Loader2, Building } from 'lucide-react';
import { StudentAuth, ClientAuth, TertiaryAuthForm } from '../components/auth/AuthForms';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';

type Intent = 'student' | 'client' | 'tertiary' | null;

export default function HomePage() {
  const { savedCredentials, clearSavedCredentials } = useAuth();
  const [intent, setIntent] = useState<Intent>(null);
  const [autoLogging, setAutoLogging] = useState<'student' | 'client' | null>(null);
  const [autoError, setAutoError] = useState('');

  async function handlePortalClick(role: 'student' | 'client' | 'tertiary') {
    if (role === 'tertiary') {
      setIntent('tertiary');
      return;
    }
    // If saved credentials match this portal role, auto-login
    if (savedCredentials && savedCredentials.role === role) {
      setAutoLogging(role);
      setAutoError('');
      try {
        const { error } = await supabase.auth.signInWithPassword({
          email: savedCredentials.email,
          password: savedCredentials.password,
        });
        if (error) {
          // Credentials are stale — clear them and fall through to manual form
          clearSavedCredentials();
          setAutoLogging(null);
          setIntent(role);
        }
        // On success, AuthContext onAuthStateChange will redirect automatically
      } catch {
        clearSavedCredentials();
        setAutoLogging(null);
        setIntent(role);
      }
      return;
    }
    setIntent(role);
  }

  const savedRole = savedCredentials?.role ?? null;

  return (
    <div className="min-h-screen bg-[#121212] flex flex-col">
      {/* Header */}
      <header className="border-b border-[#2A2A2A] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#00FF87] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#121212]" />
            </div>
            <span className="text-white font-bold text-lg tracking-tight">CampusExec</span>
            <span className="hidden sm:inline text-white/20 text-xs border border-white/10 rounded px-2 py-0.5 font-mono">v1.0 BETA</span>
          </div>
          <div className="flex items-center gap-2 text-white/30 text-xs font-mono">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00FF87] animate-pulse" />
            System Online
          </div>
        </div>
      </header>

      {/* Hero */}
      <main className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        {!intent ? (
          <div className="w-full max-w-4xl">
            {/* Hero text */}
            <div className="text-center mb-14">
              <div className="inline-flex items-center gap-2 bg-[#00FF87]/10 border border-[#00FF87]/20 rounded-full px-4 py-1.5 text-[#00FF87] text-xs font-mono uppercase tracking-widest mb-6">
                <div className="w-1.5 h-1.5 rounded-full bg-[#00FF87] animate-pulse" />
                Verified Escrow-Backed Gig Platform
              </div>
              <h1 className="text-5xl sm:text-6xl font-black text-white leading-tight mb-4">
                Campus<span className="text-[#00FF87]">Exec</span>
              </h1>
              <p className="text-white/50 text-lg max-w-xl mx-auto leading-relaxed">
                The secure talent marketplace connecting university students with verified businesses.
                Every gig is <span className="text-[#DFFF00] font-semibold">100% funded in escrow</span> before you start work.
              </p>
            </div>

            {/* Auto-login error */}
            {autoError && (
              <div className="mb-4 max-w-md mx-auto p-3 bg-red-500/10 border border-red-500/30 rounded-lg text-red-400 text-sm text-center">
                {autoError}
              </div>
            )}

            {/* CTA cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Student CTA */}
              <button
                onClick={() => handlePortalClick('student')}
                disabled={!!autoLogging}
                className="group relative bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-8 text-left hover:border-[#00FF87]/50 transition-all duration-300 hover:shadow-[0_0_40px_rgba(0,255,135,0.08)] overflow-hidden disabled:cursor-wait"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#00FF87]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="w-14 h-14 rounded-xl bg-[#00FF87] flex items-center justify-center mb-5">
                    {autoLogging === 'student'
                      ? <Loader2 className="w-7 h-7 text-[#121212] animate-spin" />
                      : <GraduationCap className="w-7 h-7 text-[#121212]" />
                    }
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">I am an Undergraduate</h2>
                  <p className="text-white/40 text-sm leading-relaxed mb-5">
                    Browse verified gigs, earn money, build your portfolio. Funds held in escrow — always paid.
                  </p>

                  {/* Show "auto-login" pill when saved credentials exist for this role */}
                  {savedRole === 'student' && autoLogging !== 'student' ? (
                    <div className="inline-flex items-center gap-2 bg-[#00FF87] text-[#121212] font-bold text-sm px-5 py-2.5 rounded-lg">
                      <Zap className="w-4 h-4" />
                      Auto-Login Saved — Click to Enter
                    </div>
                  ) : autoLogging === 'student' ? (
                    <div className="inline-flex items-center gap-2 bg-[#00FF87]/20 text-[#00FF87] font-bold text-sm px-5 py-2.5 rounded-lg border border-[#00FF87]/30">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Authenticating...
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 bg-[#00FF87] text-[#121212] font-bold text-sm px-5 py-2.5 rounded-lg group-hover:gap-3 transition-all">
                      Student Login / Register
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </button>

              {/* Client CTA */}
              <button
                onClick={() => handlePortalClick('client')}
                disabled={!!autoLogging}
                className="group relative bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-8 text-left hover:border-[#DFFF00]/50 transition-all duration-300 hover:shadow-[0_0_40px_rgba(223,255,0,0.08)] overflow-hidden disabled:cursor-wait"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-[#DFFF00]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="relative">
                  <div className="w-14 h-14 rounded-xl bg-[#DFFF00] flex items-center justify-center mb-5">
                    {autoLogging === 'client'
                      ? <Loader2 className="w-7 h-7 text-[#121212] animate-spin" />
                      : <Building2 className="w-7 h-7 text-[#121212]" />
                    }
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-2">I am a Business Owner</h2>
                  <p className="text-white/40 text-sm leading-relaxed mb-5">
                    Post gigs, find top campus talent. Anonymized profiles protect both sides until handshake.
                  </p>

                  {savedRole === 'client' && autoLogging !== 'client' ? (
                    <div className="inline-flex items-center gap-2 bg-[#DFFF00] text-[#121212] font-bold text-sm px-5 py-2.5 rounded-lg">
                      <Zap className="w-4 h-4" />
                      Auto-Login Saved — Click to Enter
                    </div>
                  ) : autoLogging === 'client' ? (
                    <div className="inline-flex items-center gap-2 bg-[#DFFF00]/20 text-[#DFFF00] font-bold text-sm px-5 py-2.5 rounded-lg border border-[#DFFF00]/30">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Authenticating...
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 bg-[#DFFF00] text-[#121212] font-bold text-sm px-5 py-2.5 rounded-lg group-hover:gap-3 transition-all">
                      Client Registration
                      <ChevronRight className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </button>
            </div>

            {/* Institutional banner */}
            <button
              onClick={() => handlePortalClick('tertiary')}
              className="w-full mt-4 group relative bg-[#1E1E1E] border border-[#00FF87]/25 rounded-2xl px-8 py-5 text-left hover:border-[#00FF87]/60 hover:shadow-[0_0_30px_rgba(0,255,135,0.07)] transition-all duration-300 overflow-hidden"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#00FF87]/3 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="relative flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-11 h-11 rounded-xl bg-[#2A2A2A] border border-[#00FF87]/20 flex items-center justify-center flex-shrink-0">
                    <Building className="w-5 h-5 text-[#00FF87]" />
                  </div>
                  <div className="text-left">
                    <p className="text-white font-bold text-base leading-tight">
                      Tertiary Institution Partnerships &amp; Administrative Gate
                    </p>
                    <p className="text-white/35 text-xs mt-0.5">
                      Campus ICT Lab sync &bull; Verified student registries &bull; Hostel workstation tracking
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-[#00FF87]/50 group-hover:text-[#00FF87] group-hover:translate-x-0.5 transition-all flex-shrink-0" />
              </div>
            </button>

            {/* Saved credentials notice */}
            {savedRole && (
              <div className="mt-4 flex items-center justify-center gap-3">
                <div className="flex items-center gap-2 bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl px-4 py-2.5 text-xs text-white/40">
                  <Zap className="w-3 h-3 text-[#00FF87]" />
                  Auto-login active for your{' '}
                  <span className={savedRole === 'student' ? 'text-[#00FF87]' : 'text-[#DFFF00]'}>
                    {savedRole}
                  </span>{' '}
                  account
                  <button
                    onClick={clearSavedCredentials}
                    className="ml-2 text-white/20 hover:text-red-400 transition-colors underline underline-offset-2"
                  >
                    clear
                  </button>
                </div>
              </div>
            )}

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-4 mt-8">
              {[
                { label: 'Escrow Protected', sub: 'Funds locked before work' },
                { label: 'vNIN Verified',    sub: 'Identity-backed withdrawals' },
                { label: 'Dual-Blind',       sub: 'Anonymous until matched' },
              ].map(badge => (
                <div key={badge.label} className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl p-4 text-center">
                  <p className="text-white text-sm font-semibold">{badge.label}</p>
                  <p className="text-white/30 text-xs mt-1">{badge.sub}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md">
            <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-8 relative">
              <button
                onClick={() => setIntent(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-white/40 hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              {intent === 'student' ? (
                <StudentAuth onClose={() => setIntent(null)} />
              ) : intent === 'client' ? (
                <ClientAuth onClose={() => setIntent(null)} />
              ) : (
                <TertiaryAuthForm onClose={() => setIntent(null)} />
              )}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#2A2A2A] px-6 py-4">
        <div className="max-w-7xl mx-auto text-center text-white/20 text-xs font-mono">
          CampusExec &copy; {new Date().getFullYear()} &mdash; Secure Talent Marketplace &mdash; All transactions escrow-backed
        </div>
      </footer>
    </div>
  );
}
