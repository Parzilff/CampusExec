import React, { useEffect, useState, useCallback } from 'react';
import {
  MapPin, Clock, Tag, ChevronRight, Briefcase, Filter, Search,
  Loader2, Lock, X, Send, Zap, AlertTriangle, CheckCircle,
} from 'lucide-react';
import { supabase, type Gig } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const CATEGORY_COLORS: Record<string, string> = {
  'Design':      'text-purple-400 bg-purple-400/10 border-purple-400/20',
  'Development': 'text-blue-400   bg-blue-400/10   border-blue-400/20',
  'Marketing':   'text-orange-400 bg-orange-400/10 border-orange-400/20',
  'Research':    'text-cyan-400   bg-cyan-400/10   border-cyan-400/20',
  'Writing':     'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  'Other':       'text-white/40   bg-white/5       border-white/10',
};

const DEMO_GIGS: Gig[] = [
  {
    id: 'd1', client_id: 'x', title: 'Build a Landing Page for SaaS Product',
    description: 'We need a clean, conversion-focused landing page. Must be mobile responsive. Stack: HTML/Tailwind or React. Figma design provided.',
    category: 'Development', location_area: 'Samonda, Ibadan', budget: 25000,
    duration: '5 days', skills_required: ['React', 'Tailwind CSS', 'Figma'],
    status: 'open', funded_in_escrow: true, anonymous_label: 'Verified Tech Startup', created_at: new Date().toISOString(),
  },
  {
    id: 'd2', client_id: 'x', title: 'Social Media Content Calendar (30 days)',
    description: 'Create a 30-day content calendar for Instagram and Twitter. Must include captions, hashtags, and visual strategy for a fintech brand.',
    category: 'Marketing', location_area: 'Bodija, Ibadan', budget: 15000,
    duration: '3 days', skills_required: ['Copywriting', 'Social Media', 'Canva'],
    status: 'open', funded_in_escrow: true, anonymous_label: 'Verified Fintech Company', created_at: new Date().toISOString(),
  },
  {
    id: 'd3', client_id: 'x', title: 'Logo & Brand Identity Design',
    description: 'Design a minimal, modern logo + brand kit for a food-tech startup. Deliverables: SVG files, brand guidelines PDF, color palette.',
    category: 'Design', location_area: 'Challenge, Ibadan', budget: 20000,
    duration: '4 days', skills_required: ['Adobe Illustrator', 'Branding', 'Typography'],
    status: 'open', funded_in_escrow: true, anonymous_label: 'Verified FoodTech Startup', created_at: new Date().toISOString(),
  },
  {
    id: 'd4', client_id: 'x', title: 'Market Research Report – EdTech Sector',
    description: 'Conduct structured market research on the Nigerian EdTech landscape. Provide a 15-page report with data, analysis, and growth projections.',
    category: 'Research', location_area: 'UI Campus Area, Ibadan', budget: 18000,
    duration: '7 days', skills_required: ['Research', 'Data Analysis', 'Report Writing'],
    status: 'open', funded_in_escrow: true, anonymous_label: 'Verified Education Company', created_at: new Date().toISOString(),
  },
  {
    id: 'd5', client_id: 'x', title: 'Product Description Copy for 50 SKUs',
    description: 'Write engaging product descriptions for an e-commerce store. SEO-optimized, 100-150 words per product. Style guide provided.',
    category: 'Writing', location_area: 'Ring Road, Ibadan', budget: 22000,
    duration: '6 days', skills_required: ['SEO Copywriting', 'E-commerce', 'English'],
    status: 'open', funded_in_escrow: true, anonymous_label: 'Verified E-Commerce Brand', created_at: new Date().toISOString(),
  },
  {
    id: 'd6', client_id: 'x', title: 'Mobile App UI/UX Wireframes',
    description: 'Design wireframes and high-fidelity mockups for a 6-screen mobile app (ride-hailing). Tools: Figma. Must include user flow diagrams.',
    category: 'Design', location_area: 'Dugbe, Ibadan', budget: 30000,
    duration: '5 days', skills_required: ['Figma', 'UI/UX', 'Prototyping'],
    status: 'open', funded_in_escrow: true, anonymous_label: 'Verified Logistics Startup', created_at: new Date().toISOString(),
  },
];

interface ProposalModalProps {
  gig: Gig;
  onClose: () => void;
}

function ProposalModal({ gig, onClose }: ProposalModalProps) {
  const { user, profile } = useAuth();
  const isElite = profile?.is_elite_scholar ?? false;

  const [bidCount, setBidCount] = useState<number | null>(null);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [proposalText, setProposalText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loadingBids, setLoadingBids] = useState(true);

  useEffect(() => {
    async function load() {
      // Count standard bids (non-elite slots)
      const { count } = await supabase
        .from('proposals')
        .select('*', { count: 'exact', head: true })
        .eq('gig_id', gig.id)
        .eq('is_elite_slot', false);
      setBidCount(count ?? 0);

      if (user) {
        const { data } = await supabase
          .from('proposals')
          .select('id')
          .eq('gig_id', gig.id)
          .eq('student_id', user.id)
          .maybeSingle();
        setAlreadyApplied(!!data);
      }
      setLoadingBids(false);
    }
    // For demo gigs (no real DB record), simulate 1 bid
    if (gig.id.startsWith('d')) {
      setBidCount(1);
      setLoadingBids(false);
    } else {
      load();
    }
  }, [gig.id, user]);

  const CAP = 3;
  const capReached = (bidCount ?? 0) >= CAP;
  // Elite can submit as 4th slot if cap reached
  const canSubmit = (!capReached || isElite) && !alreadyApplied && !submitted;

  async function handleSubmit() {
    if (!proposalText.trim()) { setError('Proposal cannot be empty.'); return; }
    if (proposalText.trim().length < 40) { setError('Please write at least 40 characters.'); return; }
    if (!user) return;

    setSubmitting(true);
    setError('');
    try {
      if (!gig.id.startsWith('d')) {
        const { error: insertErr } = await supabase.from('proposals').insert({
          gig_id: gig.id,
          student_id: user.id,
          proposal_text: proposalText.trim(),
          is_elite_slot: isElite && capReached,
          status: 'pending',
        });
        if (insertErr) throw insertErr;
      }
      setSubmitted(true);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  const catColor = CATEGORY_COLORS[gig.category] || CATEGORY_COLORS['Other'];

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl overflow-hidden shadow-[0_0_100px_rgba(0,0,0,0.7)] flex flex-col max-h-[90vh]">

        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-5 border-b border-[#2A2A2A]">
          <div className="flex-1 min-w-0">
            <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md border mb-1.5 ${catColor}`}>
              <Tag className="w-3 h-3" />{gig.category}
            </span>
            <h2 className="text-white font-bold text-base leading-snug">{gig.title}</h2>
            <p className="text-white/40 text-xs mt-0.5">{gig.anonymous_label} · ₦{gig.budget.toLocaleString()}</p>
          </div>
          <button onClick={onClose} className="flex-shrink-0 w-8 h-8 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-white/40 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-4">
          {/* Gig details */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl px-3 py-2.5 flex items-center gap-2">
              <MapPin className="w-3.5 h-3.5 text-white/30" />
              <span className="text-white/60 text-xs">{gig.location_area}</span>
            </div>
            <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl px-3 py-2.5 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5 text-white/30" />
              <span className="text-white/60 text-xs">{gig.duration}</span>
            </div>
          </div>

          <div className="bg-[#00FF87]/5 border border-[#00FF87]/15 rounded-xl px-4 py-3">
            <p className="text-white/50 text-xs leading-relaxed">{gig.description}</p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {gig.skills_required.map(s => (
              <span key={s} className="text-xs bg-[#2A2A2A] text-white/50 px-2 py-0.5 rounded-md border border-white/5">{s}</span>
            ))}
          </div>

          {/* Bid cap status */}
          {loadingBids ? (
            <div className="flex items-center gap-2 text-white/30 text-xs">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Checking applicant slots...
            </div>
          ) : (
            <div className="flex items-center justify-between">
              {capReached && !isElite ? (
                <div className="flex items-center gap-2 bg-[#2A2A2A] border border-white/10 rounded-lg px-3 py-2 text-white/40 text-xs font-semibold">
                  🔒 Applicant Cap Reached ({bidCount}/3)
                </div>
              ) : capReached && isElite ? (
                <div className="flex items-center gap-2 bg-[#DFFF00]/8 border border-[#DFFF00]/30 rounded-lg px-3 py-2 text-[#DFFF00] text-xs font-bold">
                  <Zap className="w-3.5 h-3.5" /> Elite Scholar 4th-Slot Bypass Available
                </div>
              ) : (
                <div className="flex items-center gap-2 bg-[#00FF87]/8 border border-[#00FF87]/20 rounded-lg px-3 py-2 text-[#00FF87] text-xs">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#00FF87]" />
                  {CAP - (bidCount ?? 0)} of {CAP} standard slots open
                </div>
              )}
              {alreadyApplied && (
                <div className="flex items-center gap-1.5 text-[#00FF87] text-xs font-medium">
                  <CheckCircle className="w-3.5 h-3.5" /> Applied
                </div>
              )}
            </div>
          )}

          {/* Submitted state */}
          {submitted ? (
            <div className="bg-[#00FF87]/8 border border-[#00FF87]/30 rounded-xl p-5 flex flex-col items-center gap-3 text-center">
              <div className="w-12 h-12 rounded-full bg-[#00FF87]/15 border border-[#00FF87]/40 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-[#00FF87]" />
              </div>
              <div>
                <p className="text-white font-bold">Proposal Submitted!</p>
                <p className="text-white/40 text-xs mt-1">
                  {isElite && capReached
                    ? 'Your Elite Scholar 4th-slot bypass was used.'
                    : 'The client will review your proposal anonymously.'}
                </p>
              </div>
              <button onClick={onClose} className="btn-primary text-sm px-6">Done</button>
            </div>
          ) : canSubmit ? (
            <>
              <div>
                <label className="block text-white/60 text-xs font-medium mb-2">Submit Your Executive Proposal</label>
                <textarea
                  rows={5}
                  placeholder="Describe your approach, relevant experience, and why you're the best fit for this gig. Be specific and professional."
                  value={proposalText}
                  onChange={e => { setProposalText(e.target.value); setError(''); }}
                  className="input-field resize-none text-sm leading-relaxed"
                />
                <p className="text-white/20 text-xs mt-1">{proposalText.length} chars · min 40</p>
              </div>

              {error && (
                <div className="flex items-center gap-2 text-red-400 text-xs">
                  <AlertTriangle className="w-3.5 h-3.5" />{error}
                </div>
              )}

              <button
                onClick={handleSubmit}
                disabled={submitting || proposalText.trim().length < 40}
                className={`w-full flex items-center justify-center gap-2 font-bold text-sm py-3 rounded-xl transition-all ${
                  isElite && capReached
                    ? 'bg-[#DFFF00]/15 hover:bg-[#DFFF00]/25 border border-[#DFFF00]/40 text-[#DFFF00] disabled:opacity-40'
                    : 'btn-primary disabled:opacity-40'
                }`}
              >
                {submitting
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting...</>
                  : <><Send className="w-4 h-4" /> Submit Proposal to Client</>
                }
              </button>
            </>
          ) : !alreadyApplied && capReached && !isElite ? (
            <div className="text-center py-4">
              <p className="text-white/40 text-sm">This gig has reached its maximum applicant capacity.</p>
              <p className="text-white/20 text-xs mt-1">Elite Scholar badge holders may bypass this limit.</p>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface MarketplaceProps {
  viewerMode?: boolean;
}

export default function Marketplace({ viewerMode = false }: MarketplaceProps) {
  const { profile } = useAuth();
  const isStudent = profile?.role === 'student';

  const [gigs, setGigs] = useState<Gig[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('All');
  const [selectedGig, setSelectedGig] = useState<Gig | null>(null);

  useEffect(() => {
    async function fetchGigs() {
      const { data, error } = await supabase
        .from('gigs')
        .select('*')
        .eq('status', 'open')
        .order('created_at', { ascending: false });

      setGigs(!error && data && data.length > 0 ? data : DEMO_GIGS);
      setLoading(false);
    }
    fetchGigs();
  }, []);

  const categories = ['All', ...Array.from(new Set(gigs.map(g => g.category)))];

  const filtered = gigs.filter(g => {
    const matchSearch = !search || g.title.toLowerCase().includes(search.toLowerCase()) || g.description.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCat === 'All' || g.category === filterCat;
    return matchSearch && matchCat;
  });

  const handleViewDetails = useCallback((gig: Gig) => {
    if (!viewerMode && isStudent) setSelectedGig(gig);
  }, [viewerMode, isStudent]);

  return (
    <div className="min-h-screen bg-[#121212] pb-16">
      {selectedGig && (
        <ProposalModal gig={selectedGig} onClose={() => setSelectedGig(null)} />
      )}

      {viewerMode && (
        <div className="bg-[#DFFF00]/8 border-b border-[#DFFF00]/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center gap-3">
            <Lock className="w-4 h-4 text-[#DFFF00] flex-shrink-0" />
            <p className="text-[#DFFF00] text-xs font-semibold">
              Viewer Mode — Market Price Curation Only.{' '}
              <span className="text-[#DFFF00]/60 font-normal">You are browsing as a Client. Gig applications are disabled.</span>
            </p>
          </div>
        </div>
      )}

      {/* Search + filter */}
      <div className="border-b border-[#2A2A2A] bg-[#121212] sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="text"
                placeholder="Search gigs..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-lg pl-9 pr-4 py-2.5 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#00FF87]/50"
              />
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
              <Filter className="w-4 h-4 text-white/30 flex-shrink-0" />
              {categories.map(cat => (
                <button key={cat} onClick={() => setFilterCat(cat)}
                  className={`flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    filterCat === cat ? 'bg-[#00FF87] text-[#121212]' : 'bg-[#1E1E1E] border border-[#2A2A2A] text-white/50 hover:text-white'
                  }`}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">{viewerMode ? 'Market Pricing Feed' : 'Live Gig Board'}</h1>
            <p className="text-white/40 text-sm mt-0.5">{filtered.length} {viewerMode ? 'active listings' : 'open opportunities'}</p>
          </div>
          <div className="flex items-center gap-2 text-[#00FF87] text-xs font-mono">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00FF87] animate-pulse" />
            All funds verified in escrow
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 text-[#00FF87] animate-spin" /></div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-white/30">
            <Briefcase className="w-12 h-12 mx-auto mb-4 opacity-30" />
            <p>No gigs match your search.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map(gig => (
              <GigCard key={gig.id} gig={gig} viewerMode={viewerMode} onViewDetails={handleViewDetails} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function GigCard({ gig, viewerMode, onViewDetails }: { gig: Gig; viewerMode: boolean; onViewDetails: (g: Gig) => void }) {
  const [expanded, setExpanded] = useState(false);
  const catColor = CATEGORY_COLORS[gig.category] || CATEGORY_COLORS['Other'];

  return (
    <div className={`group bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-5 flex flex-col gap-4 transition-all duration-300 ${
      viewerMode
        ? 'hover:border-[#DFFF00]/20 hover:shadow-[0_0_30px_rgba(223,255,0,0.04)]'
        : 'hover:border-[#00FF87]/30 hover:shadow-[0_0_30px_rgba(0,255,135,0.05)]'
    }`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md border mb-2 ${catColor}`}>
            <Tag className="w-3 h-3" />{gig.category}
          </span>
          <h3 className="text-white font-semibold text-sm leading-snug">{gig.title}</h3>
        </div>
        <div className="flex-shrink-0 text-right">
          <p className="text-[#00FF87] font-bold text-lg">₦{gig.budget.toLocaleString()}</p>
          <p className="text-white/30 text-xs">budget</p>
        </div>
      </div>

      <div className="flex items-center gap-2 bg-[#00FF87]/5 border border-[#00FF87]/20 rounded-lg px-3 py-2">
        <div className="w-2 h-2 rounded-full bg-[#00FF87] flex-shrink-0" />
        <span className="text-[#00FF87] text-xs font-semibold">100% Funded Upfront in Escrow</span>
      </div>

      <div className="flex items-center gap-4 text-white/40 text-xs">
        <span className="flex items-center gap-1.5"><MapPin className="w-3 h-3" />{gig.location_area}</span>
        <span className="flex items-center gap-1.5"><Clock className="w-3 h-3" />{gig.duration}</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-white/30">
          <Briefcase className="w-3.5 h-3.5" />
        </div>
        <div>
          <p className="text-white/70 text-xs font-medium">{gig.anonymous_label}</p>
          <p className="text-white/20 text-xs">Identity protected until match</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {gig.skills_required.slice(0, 4).map(skill => (
          <span key={skill} className="text-xs bg-[#2A2A2A] text-white/50 px-2 py-0.5 rounded-md border border-white/5">{skill}</span>
        ))}
      </div>

      <div>
        <p className={`text-white/40 text-xs leading-relaxed ${expanded ? '' : 'line-clamp-2'}`}>{gig.description}</p>
        <button onClick={() => setExpanded(!expanded)} className="text-[#00FF87]/60 text-xs mt-1 hover:text-[#00FF87] transition-colors">
          {expanded ? 'Show less' : 'Read more'}
        </button>
      </div>

      {viewerMode ? (
        <div className="mt-auto w-full flex items-center justify-center gap-2 bg-[#2A2A2A] border border-white/5 rounded-xl py-2.5 cursor-default select-none">
          <Lock className="w-3.5 h-3.5 text-[#DFFF00]" />
          <span className="text-[#DFFF00]/80 text-xs font-semibold tracking-wide">Viewer Mode — Market Price Curation Only</span>
        </div>
      ) : (
        <button
          onClick={() => onViewDetails(gig)}
          className="mt-auto w-full flex items-center justify-center gap-2 bg-[#00FF87]/10 hover:bg-[#00FF87] border border-[#00FF87]/30 hover:border-[#00FF87] text-[#00FF87] hover:text-[#121212] font-semibold text-sm py-2.5 rounded-xl transition-all duration-200"
        >
          View Details & Apply <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
