import React, { useEffect, useState } from 'react';
import {
  Briefcase, Calendar, DollarSign, Clock, CheckCircle,
  AlertCircle, Loader2, Plus, BarChart3, Layers, Eye
} from 'lucide-react';
import { supabase, type Gig } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const MILESTONE_PHASES = [
  'Phase 1: Brief Submitted',
  'Phase 1: Draft Review',
  'Phase 2: Revision Round',
  'Phase 2: Quality Check',
  'Phase 3: Final Delivery',
  'Phase 3: Approval Pending',
];

const CATEGORY_COLORS: Record<string, string> = {
  'Design':      'text-purple-400 bg-purple-400/10 border-purple-400/20',
  'Development': 'text-blue-400   bg-blue-400/10   border-blue-400/20',
  'Marketing':   'text-orange-400 bg-orange-400/10 border-orange-400/20',
  'Research':    'text-cyan-400   bg-cyan-400/10   border-cyan-400/20',
  'Writing':     'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  'Other':       'text-white/40   bg-white/5       border-white/10',
};

function milestoneForGig(gig: Gig): string {
  const seed = gig.id.charCodeAt(0) % MILESTONE_PHASES.length;
  return MILESTONE_PHASES[seed];
}

function statusLabel(gig: Gig): { text: string; dot: string; badge: string } {
  if (gig.status === 'open') {
    return {
      text: 'Active',
      dot: 'bg-[#00FF87]',
      badge: 'text-[#00FF87] bg-[#00FF87]/10 border-[#00FF87]/25',
    };
  }
  return {
    text: 'Milestone Awaiting Approval',
    dot: 'bg-yellow-400',
    badge: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/25',
  };
}

export default function ClientGigManager() {
  const { user } = useAuth();
  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('gigs')
      .select('*')
      .eq('client_id', user.id)
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setGigs(data);
        setLoading(false);
      });
  }, [user]);

  const totalEscrow = gigs.reduce((s, g) => s + g.budget, 0);
  const activeCount = gigs.filter(g => g.status === 'open').length;
  const pendingCount = gigs.filter(g => g.status !== 'open' && g.status !== 'completed').length;

  return (
    <div className="min-h-screen bg-[#121212] pb-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center flex-shrink-0">
              <Layers className="w-5 h-5 text-[#DFFF00]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">My Posted Gigs</h1>
              <p className="text-white/40 text-sm">Manage your active gig listings</p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-[#00FF87]/5 border border-[#00FF87]/20 rounded-xl px-4 py-2.5">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00FF87] animate-pulse" />
            <span className="text-[#00FF87] text-xs font-mono font-semibold">
              All budgets held in escrow
            </span>
          </div>
        </div>

        {/* Summary stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-4 h-4 text-[#DFFF00]" />
              <span className="text-white/40 text-xs">Total Posted</span>
            </div>
            <p className="text-white font-bold text-2xl">{gigs.length}</p>
          </div>
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-4 h-4 text-[#00FF87]" />
              <span className="text-white/40 text-xs">Active Gigs</span>
            </div>
            <p className="text-white font-bold text-2xl">{activeCount}</p>
          </div>
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl p-4 col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-4 h-4 text-[#00FF87]" />
              <span className="text-white/40 text-xs">Total Escrow Value</span>
            </div>
            <p className="text-[#00FF87] font-bold text-2xl">
              ₦{totalEscrow.toLocaleString()}
            </p>
          </div>
        </div>

        {/* Gig list */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#DFFF00] animate-spin" />
          </div>
        ) : gigs.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="flex flex-col gap-3">
            {gigs.map(gig => (
              <GigManageCard key={gig.id} gig={gig} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-[#1E1E1E] border border-[#2A2A2A] flex items-center justify-center">
        <Briefcase className="w-8 h-8 text-white/20" />
      </div>
      <div>
        <p className="text-white/60 font-semibold">No gigs posted yet</p>
        <p className="text-white/30 text-sm mt-1">
          Head to "Post a Gig" to publish your first listing.
        </p>
      </div>
    </div>
  );
}

function GigManageCard({ gig }: { gig: Gig }) {
  const [expanded, setExpanded] = useState(false);
  const status = statusLabel(gig);
  const milestone = milestoneForGig(gig);
  const catColor = CATEGORY_COLORS[gig.category] || CATEGORY_COLORS['Other'];

  const publishedDate = new Date(gig.created_at).toLocaleDateString('en-NG', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl overflow-hidden hover:border-[#DFFF00]/20 transition-all duration-300">
      {/* Main row */}
      <div className="p-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">

          {/* Left: title + meta */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md border ${catColor}`}>
                {gig.category}
              </span>
              {/* Status badge */}
              <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${status.badge}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
                {status.text === 'Active' ? '🟢 Active' : '🟡 Milestone Awaiting Approval'}
              </span>
            </div>
            <h3 className="text-white font-bold text-base leading-snug mb-3">{gig.title}</h3>

            {/* Inline meta grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-4 gap-y-2">
              <MetaItem icon={<Calendar className="w-3.5 h-3.5" />} label="Published" value={publishedDate} />
              <MetaItem icon={<Clock className="w-3.5 h-3.5" />} label="Duration" value={gig.duration} />
              <MetaItem
                icon={<Briefcase className="w-3.5 h-3.5" />}
                label="Milestone"
                value={milestone}
                highlight
              />
              <MetaItem
                icon={<DollarSign className="w-3.5 h-3.5" />}
                label="Escrow Balance"
                value={`₦${gig.budget.toLocaleString()}`}
                green
              />
            </div>
          </div>

          {/* Right: escrow badge + expand toggle */}
          <div className="flex sm:flex-col items-center sm:items-end gap-3 flex-shrink-0">
            <div className="bg-[#00FF87]/5 border border-[#00FF87]/20 rounded-xl px-3 py-2 text-center">
              <p className="text-[#00FF87] font-black text-lg leading-none">
                ₦{gig.budget.toLocaleString()}
              </p>
              <p className="text-[#00FF87]/50 text-xs mt-0.5">in escrow</p>
            </div>
            <button
              onClick={() => setExpanded(e => !e)}
              className="flex items-center gap-1.5 text-white/30 hover:text-white/70 text-xs transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              {expanded ? 'Hide' : 'Details'}
            </button>
          </div>
        </div>
      </div>

      {/* Expanded detail panel */}
      {expanded && (
        <div className="border-t border-[#2A2A2A] bg-[#161616] px-5 py-4 flex flex-col gap-3">
          <p className="text-white/50 text-xs leading-relaxed">{gig.description}</p>
          <div className="flex flex-wrap gap-1.5">
            {gig.skills_required.map(s => (
              <span key={s} className="text-xs bg-[#2A2A2A] text-white/50 px-2 py-0.5 rounded-md border border-white/5">
                {s}
              </span>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-1">
            <div className="flex-1 h-1.5 rounded-full bg-[#2A2A2A] overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#00FF87] to-[#DFFF00]"
                style={{ width: milestone.startsWith('Phase 3') ? '90%' : milestone.startsWith('Phase 2') ? '55%' : '25%' }}
              />
            </div>
            <span className="text-white/30 text-xs font-mono flex-shrink-0">
              {milestone.startsWith('Phase 3') ? '90%' : milestone.startsWith('Phase 2') ? '55%' : '25%'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

function MetaItem({
  icon, label, value, highlight, green,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
  green?: boolean;
}) {
  return (
    <div>
      <div className="flex items-center gap-1 text-white/25 mb-0.5">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className={`text-xs font-semibold truncate ${green ? 'text-[#00FF87]' : highlight ? 'text-[#DFFF00]' : 'text-white/70'}`}>
        {value}
      </p>
    </div>
  );
}
