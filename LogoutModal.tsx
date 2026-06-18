import React, { useState } from 'react';
import { LogOut, Shield, X, Check } from 'lucide-react';

interface LogoutModalProps {
  onConfirm: (saveCredentials: boolean) => void;
  onCancel: () => void;
}

export default function LogoutModal({ onConfirm, onCancel }: LogoutModalProps) {
  const [save, setSave] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#121212]/80 backdrop-blur-xl">
      <div className="w-full max-w-sm bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.6)]">

        {/* Header strip */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00FF87]/10 border border-[#00FF87]/25 flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#00FF87]" />
            </div>
            <div>
              <h2 className="text-white font-bold text-base leading-none">Secure Logout Session</h2>
              <p className="text-white/30 text-xs mt-0.5">CampusExec Authentication</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="w-7 h-7 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-white/30 hover:text-white transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5 flex flex-col gap-5">

          {/* Toggle row */}
          <button
            onClick={() => setSave(v => !v)}
            className={`w-full flex items-start gap-4 p-4 rounded-xl border transition-all duration-200 text-left ${
              save
                ? 'bg-[#00FF87]/8 border-[#00FF87]/35'
                : 'bg-[#2A2A2A]/40 border-[#2A2A2A] hover:border-white/10'
            }`}
          >
            {/* Custom checkbox */}
            <div className={`flex-shrink-0 mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all duration-150 ${
              save
                ? 'bg-[#00FF87] border-[#00FF87]'
                : 'bg-transparent border-white/20'
            }`}>
              {save && <Check className="w-3 h-3 text-[#121212] stroke-[3]" />}
            </div>

            <div className="flex-1 min-w-0">
              <p className={`text-sm font-semibold leading-snug transition-colors ${save ? 'text-white' : 'text-white/60'}`}>
                Save my login credentials and automate my next profile selection
              </p>
              <p className="text-white/30 text-xs mt-1 leading-relaxed">
                {save
                  ? 'On your next visit, clicking your portal card will sign you in automatically.'
                  : 'All session data and browser cache will be cleared on exit.'}
              </p>
            </div>
          </button>

          {/* Info notice */}
          <div className={`rounded-xl px-4 py-3 border text-xs leading-relaxed transition-all ${
            save
              ? 'bg-[#00FF87]/5 border-[#00FF87]/20 text-[#00FF87]/70'
              : 'bg-white/3 border-white/8 text-white/30'
          }`}>
            {save
              ? 'Credentials are stored encrypted in local storage. You can clear them at any time from the login screen.'
              : 'Logging out will revoke your active session token and purge all local cache.'}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 btn-ghost text-sm"
            >
              Stay Logged In
            </button>
            <button
              onClick={() => onConfirm(save)}
              className="flex-1 flex items-center justify-center gap-2 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 font-bold text-sm px-4 py-2.5 rounded-xl transition-all"
            >
              <LogOut className="w-4 h-4" />
              Confirm Logout
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
