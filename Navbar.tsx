import React, { useEffect, useState } from 'react';
import {
  Shield, LogOut, GraduationCap, Building2, Building,
  LayoutDashboard, Briefcase, Settings, Layers, TrendingUp, Wallet,
  Database, MessageSquare, Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';
import LogoutModal from './LogoutModal';

interface NavProps {
  currentPage: string;
  onNavigate: (page: string) => void;
}

export default function Navbar({ currentPage, onNavigate }: NavProps) {
  const { profile, user, signOutWithOptions } = useAuth();
  const isStudent = profile?.role === 'student';
  const isClient = profile?.role === 'client';
  const isTertiaryAdmin = profile?.role === 'tertiary_admin';

  const [showLogout, setShowLogout] = useState(false);
  const [clientEscrow, setClientEscrow] = useState<number | null>(null);

  useEffect(() => {
    if (!user || !isClient) return;
    supabase
      .from('gigs')
      .select('budget')
      .eq('client_id', user.id)
      .eq('status', 'open')
      .then(({ data }) => {
        if (data) setClientEscrow(data.reduce((s, g) => s + (g.budget ?? 0), 0));
      });
  }, [user, isClient]);

  const studentLinks = [
    { id: 'marketplace',       label: 'Job Board',    icon: Briefcase },
    { id: 'dashboard',         label: 'Wallet',       icon: LayoutDashboard },
    { id: 'student-lounge',    label: 'Lounge',       icon: MessageSquare },
    { id: 'student-directory', label: 'Directory',    icon: Users },
  ];

  const clientLinks = [
    { id: 'post-gig',        label: 'Post a Gig',            icon: Briefcase },
    { id: 'manage-gigs',     label: 'My Posted Gigs',         icon: Layers },
    { id: 'market-pricing',  label: 'Explore Market Pricing', icon: TrendingUp },
    { id: 'client-settings', label: 'Settings',               icon: Settings },
  ];

  const tertiaryLinks = [
    { id: 'tertiary-dashboard', label: 'Admin Console', icon: Database },
  ];

  const links = isTertiaryAdmin ? tertiaryLinks : isStudent ? studentLinks : clientLinks;

  async function handleLogoutConfirm(saveCredentials: boolean) {
    setShowLogout(false);
    await signOutWithOptions(saveCredentials);
  }

  const walletBalance = profile?.wallet_balance ?? 0;

  return (
    <>
      {showLogout && (
        <LogoutModal
          onConfirm={handleLogoutConfirm}
          onCancel={() => setShowLogout(false)}
        />
      )}

      <header className="sticky top-0 z-40 bg-[#121212]/90 backdrop-blur-xl border-b border-[#2A2A2A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">

          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="w-8 h-8 rounded-lg bg-[#00FF87] flex items-center justify-center">
              <Shield className="w-4 h-4 text-[#121212]" />
            </div>
            <span className="text-white font-bold text-base tracking-tight hidden sm:inline">CampusExec</span>
          </div>

          <nav className="flex items-center gap-0.5 overflow-x-auto flex-1 justify-center">
            {links.map(({ id, label, icon: Icon }) => {
              const isActive = currentPage === id;
              const accentActive = isStudent
                ? 'bg-[#00FF87]/10 text-[#00FF87]'
                : isTertiaryAdmin
                  ? 'bg-[#00FF87]/10 text-[#00FF87]'
                  : 'bg-[#DFFF00]/10 text-[#DFFF00]';
              const isHighlight = isClient && (id === 'manage-gigs' || id === 'market-pricing');

              return (
                <button
                  key={id}
                  onClick={() => onNavigate(id)}
                  className={`
                    flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex-shrink-0
                    ${isActive
                      ? accentActive
                      : isHighlight
                        ? 'text-white/70 hover:text-white hover:bg-white/5'
                        : 'text-white/40 hover:text-white hover:bg-white/5'
                    }
                  `}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span className="hidden lg:inline">{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2 flex-shrink-0">

            {isStudent && (
              <div className="hidden sm:flex items-center gap-2 bg-[#00FF87]/8 border border-[#00FF87]/25 rounded-lg px-3 py-1.5 shadow-[0_0_12px_rgba(0,255,135,0.08)]">
                <Wallet className="w-3.5 h-3.5 text-[#00FF87] flex-shrink-0" />
                <span className="text-[#00FF87] text-xs font-bold font-mono whitespace-nowrap">
                  Wallet Balance: ₦{walletBalance.toLocaleString()}
                </span>
              </div>
            )}

            {isClient && (
              <div className="hidden sm:flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5">
                <TrendingUp className="w-3.5 h-3.5 text-white/60 flex-shrink-0" />
                <span className="text-white text-xs font-bold font-mono whitespace-nowrap">
                  Escrow Capital Active: ₦{(clientEscrow ?? 0).toLocaleString()}
                </span>
              </div>
            )}

            {isTertiaryAdmin && (
              <div className="hidden sm:flex items-center gap-2 bg-[#00FF87]/5 border border-[#00FF87]/20 rounded-lg px-3 py-1.5">
                <Building className="w-3.5 h-3.5 text-[#00FF87] flex-shrink-0" />
                <span className="text-[#00FF87] text-xs font-bold font-mono whitespace-nowrap">
                  Tertiary Admin
                </span>
              </div>
            )}

            <div className="hidden md:flex items-center gap-2 bg-[#1E1E1E] border border-[#2A2A2A] rounded-lg px-3 py-1.5">
              {isStudent
                ? <GraduationCap className="w-3.5 h-3.5 text-[#00FF87]" />
                : isTertiaryAdmin
                  ? <Building className="w-3.5 h-3.5 text-[#00FF87]" />
                  : <Building2 className="w-3.5 h-3.5 text-[#DFFF00]" />
              }
              <span className="text-white/70 text-xs font-medium max-w-[100px] truncate">
                {profile?.full_name}
              </span>
            </div>

            <button
              onClick={() => setShowLogout(true)}
              className="flex items-center gap-1.5 text-white/40 hover:text-red-400 text-xs px-2.5 py-2 rounded-lg hover:bg-red-500/8 border border-transparent hover:border-red-500/20 transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-medium">Log Out</span>
            </button>
          </div>
        </div>

        <div className="sm:hidden border-t border-[#2A2A2A] px-4 py-2 flex items-center justify-between">
          {isStudent && (
            <div className="flex items-center gap-1.5">
              <Wallet className="w-3 h-3 text-[#00FF87]" />
              <span className="text-[#00FF87] text-xs font-bold font-mono">
                Wallet: ₦{walletBalance.toLocaleString()}
              </span>
            </div>
          )}
          {isClient && (
            <div className="flex items-center gap-1.5">
              <TrendingUp className="w-3 h-3 text-white/50" />
              <span className="text-white text-xs font-bold font-mono">
                Escrow: ₦{(clientEscrow ?? 0).toLocaleString()}
              </span>
            </div>
          )}
          {isTertiaryAdmin && (
            <div className="flex items-center gap-1.5">
              <Building className="w-3 h-3 text-[#00FF87]" />
              <span className="text-[#00FF87] text-xs font-bold font-mono">Admin Console</span>
            </div>
          )}
          <span className="text-white/30 text-xs truncate max-w-[140px]">{profile?.full_name}</span>
        </div>
      </header>
    </>
  );
}
