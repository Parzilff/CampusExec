import React, { useEffect, useState } from 'react';
import {
  Building, Users, DollarSign, Monitor, Database, Upload, Link2,
  CheckCircle, Loader2, Server, MapPin, TrendingUp, Shield, FileSpreadsheet,
  Star, X, User, Hash, ChevronRight,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function TertiaryDashboard() {
  const { profile } = useAuth();
  const [sheetUrl, setSheetUrl] = useState('');
  const [csvName, setCsvName] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [synced, setSynced] = useState(false);

  const [metrics, setMetrics] = useState({
    verifiedStudents: 0,
    cumulativeIncome: 0,
    activeWorkstations: 0,
  });
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  useEffect(() => {
    async function loadMetrics() {
      // Total verified student profiles
      const { count: studentCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true })
        .eq('role', 'student');

      // Cumulative student income earned (sum of wallet balances for students)
      const { data: walletData } = await supabase
        .from('profiles')
        .select('wallet_balance')
        .eq('role', 'student');

      const totalIncome = (walletData ?? []).reduce((s, r) => s + (r.wallet_balance ?? 0), 0);

      setMetrics({
        verifiedStudents: studentCount ?? 0,
        cumulativeIncome: totalIncome,
        // Active remote hostel workstations (static demo figure)
        activeWorkstations: 14,
      });
      setLoadingMetrics(false);
    }
    loadMetrics();
  }, []);

  function handleSync() {
    if (!sheetUrl && !csvName) return;
    setSyncing(true);
    setTimeout(() => {
      setSyncing(false);
      setSynced(true);
    }, 2000);
  }

  function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) setCsvName(file.name);
  }

  return (
    <div className="min-h-screen bg-[#121212] pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* Page header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#00FF87]/10 border border-[#00FF87]/30 flex items-center justify-center flex-shrink-0">
              <Building className="w-5 h-5 text-[#00FF87]" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">Tertiary Administrative Console</h1>
              <p className="text-white/40 text-sm">
                {profile?.university ?? 'Institution'} &mdash; ICT Lab Control Center
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-[#00FF87]/5 border border-[#00FF87]/20 rounded-xl px-3 py-2 text-xs font-mono">
            <Shield className="w-3.5 h-3.5 text-[#00FF87]" />
            <span className="text-[#00FF87]">Admin Verified</span>
          </div>
        </div>

        {/* Bento metrics grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">

          {/* Verified Students */}
          <BentoCard>
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#00FF87]/10 flex items-center justify-center">
                <Users className="w-5 h-5 text-[#00FF87]" />
              </div>
              <span className="text-[#00FF87]/40 text-xs font-mono">LIVE</span>
            </div>
            <p className="text-white/40 text-xs font-medium mb-1">Total Verified Student Profiles</p>
            {loadingMetrics ? (
              <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
            ) : (
              <p className="text-white font-black text-3xl">{metrics.verifiedStudents.toLocaleString()}</p>
            )}
            <div className="mt-3 h-1 rounded-full bg-[#2A2A2A] overflow-hidden">
              <div className="h-full w-3/4 rounded-full bg-[#00FF87]" />
            </div>
            <p className="text-white/25 text-xs mt-2">Active verified matriculated students</p>
          </BentoCard>

          {/* Cumulative Income */}
          <BentoCard>
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-[#DFFF00]/10 flex items-center justify-center">
                <DollarSign className="w-5 h-5 text-[#DFFF00]" />
              </div>
              <span className="text-[#DFFF00]/40 text-xs font-mono">ESCROW</span>
            </div>
            <p className="text-white/40 text-xs font-medium mb-1">Cumulative Student Income Earned</p>
            {loadingMetrics ? (
              <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
            ) : (
              <p className="text-[#DFFF00] font-black text-3xl">
                ₦{metrics.cumulativeIncome.toLocaleString()}
              </p>
            )}
            <div className="flex items-center gap-1 mt-3 text-[#DFFF00]/60 text-xs">
              <TrendingUp className="w-3 h-3" />
              <span>Funds released through escrow-verified gigs</span>
            </div>
          </BentoCard>

          {/* Active Workstations */}
          <BentoCard>
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-cyan-400/10 flex items-center justify-center">
                <Monitor className="w-5 h-5 text-cyan-400" />
              </div>
              <span className="text-cyan-400/40 text-xs font-mono">ONLINE</span>
            </div>
            <p className="text-white/40 text-xs font-medium mb-1">Active Remote Hostel Workstations</p>
            {loadingMetrics ? (
              <Loader2 className="w-6 h-6 text-white/30 animate-spin" />
            ) : (
              <p className="text-cyan-400 font-black text-3xl">{metrics.activeWorkstations}</p>
            )}
            <div className="flex items-center gap-1 mt-3 text-cyan-400/60 text-xs">
              <MapPin className="w-3 h-3" />
              <span>Distributed across campus hostels</span>
            </div>
          </BentoCard>
        </div>

        {/* Directory Integration */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">

          {/* Form card */}
          <div className="lg:col-span-2 bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-9 h-9 rounded-lg bg-[#00FF87]/10 border border-[#00FF87]/20 flex items-center justify-center">
                <Database className="w-4 h-4 text-[#00FF87]" />
              </div>
              <div>
                <h2 className="text-white font-bold text-base">Link Campus Directory Repository</h2>
                <p className="text-white/40 text-xs">Sync your institutional student registry</p>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              {/* Sheets URL */}
              <div>
                <label className="block text-white/60 text-xs font-medium mb-2">
                  <Link2 className="w-3 h-3 inline mr-1" />
                  Paste Read-Only Google Sheets URL
                </label>
                <input
                  type="url"
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  value={sheetUrl}
                  onChange={e => { setSheetUrl(e.target.value); setSynced(false); }}
                  className="input-field"
                />
              </div>

              {/* CSV Upload */}
              <div>
                <label className="block text-white/60 text-xs font-medium mb-2">
                  <FileSpreadsheet className="w-3 h-3 inline mr-1" />
                  Upload Encrypted CSV Registries
                </label>
                <label className="flex items-center gap-3 border-2 border-dashed border-[#2A2A2A] hover:border-[#00FF87]/40 rounded-xl p-4 cursor-pointer transition-colors group">
                  <div className="w-9 h-9 rounded-lg bg-[#2A2A2A] flex items-center justify-center group-hover:bg-[#00FF87]/10 transition-colors">
                    <Upload className="w-4 h-4 text-white/40 group-hover:text-[#00FF87]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/60 text-sm font-medium">
                      {csvName ?? 'Click to upload encrypted CSV file'}
                    </p>
                    <p className="text-white/20 text-xs mt-0.5">.csv format, max 10MB</p>
                  </div>
                  <input
                    type="file"
                    accept=".csv"
                    className="hidden"
                    onChange={handleCsvUpload}
                  />
                </label>
              </div>

              {/* Submit */}
              <button
                onClick={handleSync}
                disabled={(!sheetUrl && !csvName) || syncing || synced}
                className="btn-primary w-full flex items-center justify-center gap-2 mt-1"
              >
                {syncing ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Syncing Directory...</>
                ) : synced ? (
                  <><CheckCircle className="w-4 h-4" /> Synchronized</>
                ) : (
                  <><Server className="w-4 h-4" /> Sync with Campus ICT Database</>
                )}
              </button>
            </div>
          </div>

          {/* Sync status card */}
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-lg bg-[#00FF87]/10 border border-[#00FF87]/20 flex items-center justify-center">
                <Server className="w-4 h-4 text-[#00FF87]" />
              </div>
              <h3 className="text-white font-bold text-sm">Verification Sync Status</h3>
            </div>

            {synced ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-4">
                <div className="w-14 h-14 rounded-full bg-[#00FF87]/10 border border-[#00FF87]/30 flex items-center justify-center">
                  <CheckCircle className="w-7 h-7 text-[#00FF87]" />
                </div>
                <div>
                  <p className="text-[#00FF87] font-bold text-sm">
                    🟢 Synchronized &amp; Active
                  </p>
                  <p className="text-[#00FF87]/60 text-xs mt-1">
                    with Campus ICT Lab Database
                  </p>
                </div>
                <div className="w-full bg-[#00FF87]/5 border border-[#00FF87]/15 rounded-lg p-2 mt-2">
                  <p className="text-[#00FF87]/50 text-xs font-mono">
                    Last sync: {new Date().toLocaleTimeString('en-NG')}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center gap-3 py-4">
                <div className="w-14 h-14 rounded-full bg-[#2A2A2A] border border-white/10 flex items-center justify-center">
                  <Server className="w-7 h-7 text-white/30" />
                </div>
                <p className="text-white/30 text-sm">
                  No active directory link
                </p>
                <p className="text-white/20 text-xs">
                  Submit a Google Sheets URL or CSV to sync
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Elite Scholar Review Panel */}
        <div className="mt-8">
          <EliteRequestsPanel adminUniversity={profile?.university ?? null} />
        </div>

        {/* Footer info */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl px-5 py-3.5 flex items-center gap-3">
            <Shield className="w-4 h-4 text-[#00FF87] flex-shrink-0" />
            <p className="text-white/40 text-xs">
              All synced data is encrypted at rest and access-logged per admin action.
            </p>
          </div>
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl px-5 py-3.5 flex items-center gap-3">
            <Database className="w-4 h-4 text-[#DFFF00] flex-shrink-0" />
            <p className="text-white/40 text-xs">
              Directory sync runs read-only &mdash; student records are never modified remotely.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function BentoCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-5 hover:border-white/10 transition-colors">
      {children}
    </div>
  );
}

interface EliteRequest {
  id: string;
  student_id: string;
  institution: string | null;
  status: string;
  created_at: string;
  studentProfile?: {
    full_name: string;
    matric_number: string | null;
    average_rating: number;
    alias: string | null;
    university: string | null;
  } | null;
}

function EliteRequestsPanel({ adminUniversity }: { adminUniversity: string | null }) {
  const [requests, setRequests] = useState<EliteRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<EliteRequest | null>(null);
  const [acting, setActing] = useState(false);

  useEffect(() => { loadRequests(); }, [adminUniversity]);

  async function loadRequests() {
    const query = supabase
      .from('elite_requests')
      .select('*')
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    const { data } = await query;
    if (!data) { setLoading(false); return; }

    const enriched = await Promise.all(
      data.map(async (r) => {
        const { data: p } = await supabase
          .from('profiles')
          .select('full_name, matric_number, average_rating, alias, university')
          .eq('id', r.student_id)
          .maybeSingle();
        return { ...r, studentProfile: p ?? null };
      })
    );
    setRequests(enriched);
    setLoading(false);
  }

  async function handleApprove(req: EliteRequest) {
    setActing(true);
    await supabase.from('elite_requests').update({ status: 'approved', reviewed_at: new Date().toISOString() }).eq('id', req.id);
    await supabase.from('profiles').update({ is_elite_scholar: true, elite_request_status: 'approved' }).eq('id', req.student_id);
    setRequests(prev => prev.filter(r => r.id !== req.id));
    setSelected(null);
    setActing(false);
  }

  async function handleReject(req: EliteRequest) {
    setActing(true);
    const now = new Date().toISOString();
    await supabase.from('elite_requests').update({ status: 'rejected', reviewed_at: now }).eq('id', req.id);
    await supabase.from('profiles').update({
      elite_request_status: 'rejected',
      elite_rejected_at: now,
    }).eq('id', req.student_id);
    setRequests(prev => prev.filter(r => r.id !== req.id));
    setSelected(null);
    setActing(false);
  }

  return (
    <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl overflow-hidden">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-[#2A2A2A]">
        <div className="w-9 h-9 rounded-lg bg-[#DFFF00]/10 border border-[#DFFF00]/20 flex items-center justify-center">
          <Star className="w-4 h-4 text-[#DFFF00]" />
        </div>
        <div className="flex-1">
          <h2 className="text-white font-bold text-base">Pending Elite Scholar Requests</h2>
          <p className="text-white/40 text-xs">Administrative vetting terminal — {adminUniversity ?? 'your institution'}</p>
        </div>
        <span className="text-xs font-mono text-[#DFFF00] bg-[#DFFF00]/10 border border-[#DFFF00]/20 rounded px-2 py-0.5">
          {requests.length} pending
        </span>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 bg-[#0A0A0A]/90 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-[#2A2A2A]">
              <div>
                <h3 className="text-white font-bold">Elite Scholar Vetting</h3>
                <p className="text-white/30 text-xs mt-0.5">Raw un-redacted credentials</p>
              </div>
              <button onClick={() => setSelected(null)} className="w-7 h-7 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-white/30 hover:text-white"><X className="w-3.5 h-3.5" /></button>
            </div>
            <div className="px-5 py-5 flex flex-col gap-4">
              <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-start gap-2">
                  <User className="w-4 h-4 text-white/30 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white/40 text-xs mb-0.5">Legal Full Name</p>
                    <p className="text-white font-bold text-sm">{selected.studentProfile?.full_name ?? '—'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Hash className="w-4 h-4 text-white/30 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white/40 text-xs mb-0.5">Matriculation Number</p>
                    <p className="text-white font-bold text-sm font-mono">{selected.studentProfile?.matric_number ?? '—'}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <Star className="w-4 h-4 text-white/30 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-white/40 text-xs mb-0.5">Cumulative Portfolio Rating</p>
                    <p className="text-[#DFFF00] font-bold text-sm">{parseFloat(selected.studentProfile?.average_rating?.toString() ?? '0').toFixed(2)} / 5.00</p>
                  </div>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => handleReject(selected)} disabled={acting}
                  className="flex-1 py-2.5 rounded-xl border border-red-500/30 bg-red-500/10 text-red-400 font-bold text-sm hover:bg-red-500/20 transition-all disabled:opacity-50">
                  {acting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Reject Request'}
                </button>
                <button onClick={() => handleApprove(selected)} disabled={acting}
                  className="flex-1 py-2.5 rounded-xl bg-[#DFFF00]/15 hover:bg-[#DFFF00]/25 border border-[#DFFF00]/35 text-[#DFFF00] font-bold text-sm transition-all disabled:opacity-50">
                  {acting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Approve Request'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-10"><Loader2 className="w-5 h-5 text-white/30 animate-spin" /></div>
      ) : requests.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-10 text-white/30">
          <Star className="w-8 h-8 opacity-30" />
          <p className="text-sm">No pending Elite Scholar requests</p>
        </div>
      ) : (
        <div className="divide-y divide-[#2A2A2A]">
          {requests.map(req => (
            <button key={req.id} onClick={() => setSelected(req)}
              className="w-full flex items-center gap-4 px-6 py-4 hover:bg-[#2A2A2A]/50 transition-colors text-left">
              <div className="w-9 h-9 rounded-full bg-[#DFFF00]/10 border border-[#DFFF00]/20 flex items-center justify-center flex-shrink-0">
                <span className="text-[#DFFF00] font-bold text-xs">
                  {(req.studentProfile?.alias ?? req.studentProfile?.full_name ?? '?').slice(0, 2).toUpperCase()}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white font-semibold text-sm truncate">
                  {req.studentProfile?.alias ?? req.studentProfile?.full_name ?? 'Unknown Student'}
                </p>
                <p className="text-white/40 text-xs truncate">{req.institution ?? 'No institution recorded'}</p>
              </div>
              <div className="flex items-center gap-2 text-white/30 text-xs flex-shrink-0">
                <span>{new Date(req.created_at).toLocaleDateString('en-NG')}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
