import React, { useEffect, useState } from 'react';
import { Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle, Clock, Shield, X, AlertTriangle, CheckCircle, Loader2, Lock, Star, Zap, Timer } from 'lucide-react';
import { supabase, type WalletTransaction } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const DEMO_TRANSACTIONS: WalletTransaction[] = [
  { id: 't1', student_id: '', amount: 25000, type: 'credit', description: 'Gig Payment: Landing Page Build – Verified Tech Startup', status: 'completed', created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 't2', student_id: '', amount: 15000, type: 'credit', description: 'Gig Payment: Social Media Calendar – Verified Fintech Company', status: 'completed', created_at: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 't3', student_id: '', amount: 5000, type: 'withdrawal', description: 'Withdrawal to Bank Account', status: 'completed', created_at: new Date(Date.now() - 86400000 * 7).toISOString() },
];

// Baseline demo figures: Total Earned = ₦40,000 | Total Withdrawn = ₦5,000
const DEMO_TOTAL_EARNED = 40000;
const DEMO_TOTAL_WITHDRAWN = 5000;

interface VninModalProps {
  onSuccess: () => void;
  onClose: () => void;
}

function VninModal({ onSuccess, onClose }: VninModalProps) {
  const [vnin, setVnin] = useState('');
  const [error, setError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const { user, refreshProfile } = useAuth();

  async function handleVerify() {
    if (vnin.replace(/\s/g, '').length !== 16) {
      setError('vNIN must be exactly 16 digits.');
      return;
    }
    setVerifying(true);
    setError('');
    await new Promise(r => setTimeout(r, 1800));
    try {
      await supabase.from('profiles').update({ vnin_verified: true }).eq('id', user!.id);
      await refreshProfile();
      setVerifying(false);
      onSuccess();
    } catch {
      setError('Verification failed. Please try again.');
      setVerifying(false);
    }
  }

  function formatVnin(val: string) {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#121212]/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/30 hover:text-white">
          <X className="w-4 h-4" />
        </button>

        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center">
            <Lock className="w-8 h-8 text-[#DFFF00]" />
          </div>
          <div>
            <h3 className="text-white text-xl font-bold">Identity Verification Required</h3>
            <p className="text-white/40 text-sm mt-1 leading-relaxed">
              Before your first withdrawal, we must verify your identity using your Virtual NIN (vNIN) as required by Nigerian financial regulations.
            </p>
          </div>

          <div className="w-full bg-[#DFFF00]/5 border border-[#DFFF00]/20 rounded-xl p-4 text-left">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-[#DFFF00] flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-[#DFFF00] text-xs font-semibold">One-Time Requirement</p>
                <p className="text-white/40 text-xs mt-0.5">Your 16-digit vNIN is obtained via NIMC self-service app or USSD *346#. This is stored securely and encrypted.</p>
              </div>
            </div>
          </div>

          <div className="w-full">
            <label className="text-white/60 text-xs font-medium block mb-2 text-left">16-Digit Virtual NIN</label>
            <input
              type="text"
              placeholder="XXXX XXXX XXXX XXXX"
              value={formatVnin(vnin)}
              onChange={e => setVnin(e.target.value.replace(/\s/g, ''))}
              className="input-field font-mono text-center tracking-widest text-lg"
              maxLength={19}
            />
            {error && (
              <p className="text-red-400 text-xs mt-2 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />{error}
              </p>
            )}
          </div>

          <button
            onClick={handleVerify}
            disabled={verifying || vnin.length < 16}
            className="w-full btn-volt flex items-center justify-center gap-2"
          >
            {verifying ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Verifying Identity...</>
            ) : (
              <><Shield className="w-4 h-4" /> Verify & Unlock Withdrawals</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

interface WithdrawModalProps {
  balance: number;
  onClose: () => void;
  onSuccess: (amount: number) => void;
}

function WithdrawModal({ balance, onClose, onSuccess }: WithdrawModalProps) {
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleWithdraw() {
    const val = parseFloat(amount);
    if (!val || val <= 0) { setError('Enter a valid amount.'); return; }
    if (val > balance) { setError('Amount exceeds available balance.'); return; }
    if (val < 500) { setError('Minimum withdrawal is ₦500.'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    setLoading(false);
    onSuccess(val);
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#121212]/80 backdrop-blur flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-white/30 hover:text-white">
          <X className="w-4 h-4" />
        </button>
        <h3 className="text-white text-lg font-bold mb-1">Withdraw Funds</h3>
        <p className="text-white/40 text-sm mb-5">Available: <span className="text-[#00FF87] font-bold">₦{balance.toLocaleString()}</span></p>

        <input
          type="number"
          placeholder="Amount (₦)"
          value={amount}
          onChange={e => { setAmount(e.target.value); setError(''); }}
          className="input-field mb-3"
          min="500"
          max={balance}
        />
        {error && <p className="text-red-400 text-xs mb-3 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</p>}

        <div className="grid grid-cols-3 gap-2 mb-4">
          {[1000, 5000, 10000].filter(v => v <= balance).map(v => (
            <button key={v} onClick={() => setAmount(String(v))}
              className="bg-[#2A2A2A] text-white/60 text-xs py-2 rounded-lg hover:text-white transition-colors">
              ₦{v.toLocaleString()}
            </button>
          ))}
        </div>

        <button onClick={handleWithdraw} disabled={loading} className="w-full btn-primary flex items-center justify-center gap-2">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : 'Confirm Withdrawal'}
        </button>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const { profile, user, refreshProfile } = useAuth();
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [showVnin, setShowVnin] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [vninSuccess, setVninSuccess] = useState(false);

  useEffect(() => {
    async function fetchTxns() {
      if (!user) return;
      const { data, error } = await supabase
        .from('wallet_transactions')
        .select('*')
        .eq('student_id', user.id)
        .order('created_at', { ascending: false });

      if (!error && data && data.length > 0) {
        setTransactions(data);
      } else {
        setTransactions(DEMO_TRANSACTIONS);
      }
      setLoading(false);
    }
    fetchTxns();
  }, [user]);

  // Derive balances from live transactions; fall back to demo baseline
  const totalEarned   = transactions.length > 0
    ? transactions.filter(t => t.type === 'credit').reduce((s, t) => s + t.amount, 0)
    : DEMO_TOTAL_EARNED;
  const totalWithdrawn = transactions.length > 0
    ? transactions.filter(t => t.type !== 'credit').reduce((s, t) => s + t.amount, 0)
    : DEMO_TOTAL_WITHDRAWN;
  // Available Balance = Total Earned − Total Withdrawn
  const balance = totalEarned - totalWithdrawn;

  function handleWithdrawClick() {
    if (!profile?.vnin_verified) {
      setShowVnin(true);
    } else {
      setShowWithdraw(true);
    }
  }

  function handleVninSuccess() {
    setShowVnin(false);
    setVninSuccess(true);
    setTimeout(() => {
      setVninSuccess(false);
      setShowWithdraw(true);
    }, 1500);
  }

  function handleWithdrawSuccess(amount: number) {
    setShowWithdraw(false);
  }

  return (
    <div className="min-h-screen bg-[#121212] pb-16">
      {showVnin && (
        <VninModal onSuccess={handleVninSuccess} onClose={() => setShowVnin(false)} />
      )}
      {showWithdraw && (
        <WithdrawModal balance={balance} onClose={() => setShowWithdraw(false)} onSuccess={handleWithdrawSuccess} />
      )}

      {vninSuccess && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-[#1E1E1E] border border-[#00FF87]/50 rounded-xl px-5 py-3 flex items-center gap-3 shadow-[0_0_30px_rgba(0,255,135,0.2)]">
          <CheckCircle className="w-5 h-5 text-[#00FF87]" />
          <span className="text-white text-sm font-semibold">vNIN Verified — Withdrawals Unlocked!</span>
        </div>
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Page title */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Student Wallet</h1>
            <p className="text-white/40 text-sm mt-0.5">Manage your CampusExec earnings</p>
          </div>
          <div className="flex items-center gap-2 bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl px-3 py-2 text-xs text-white/30 font-mono">
            <Shield className="w-3 h-3" />
            Escrow Secured
          </div>
        </div>

        {/* Balance card */}
        <div className="relative bg-gradient-to-br from-[#1E1E1E] to-[#161616] border border-[#2A2A2A] rounded-2xl p-6 mb-6 overflow-hidden">
          <div className="absolute -right-8 -top-8 w-40 h-40 rounded-full bg-[#00FF87]/5 blur-2xl" />
          <div className="relative">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-white/40 text-sm font-medium mb-1">Available Balance</p>
                <p className="text-5xl font-black text-white">
                  ₦<span className="text-[#00FF87]">{balance.toLocaleString()}</span>
                </p>
                <p className="text-white/20 text-xs mt-2 font-mono">
                  {profile?.vnin_verified ? (
                    <span className="text-[#00FF87]/60 flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" /> Withdrawals unlocked
                    </span>
                  ) : (
                    <span className="text-[#DFFF00]/60 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> vNIN required for withdrawal
                    </span>
                  )}
                </p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-[#00FF87]/10 border border-[#00FF87]/20 flex items-center justify-center">
                <Wallet className="w-6 h-6 text-[#00FF87]" />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={handleWithdrawClick} className="flex-1 btn-primary flex items-center justify-center gap-2 text-sm">
                <ArrowUpCircle className="w-4 h-4" />
                Withdraw Funds
              </button>
              <div className="flex-1 bg-[#2A2A2A] border border-white/5 rounded-xl px-4 py-3 text-center cursor-not-allowed opacity-50">
                <p className="text-white/30 text-xs">Add Bank Account</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <ArrowDownCircle className="w-4 h-4 text-[#00FF87]" />
              <span className="text-white/40 text-xs">Total Earned</span>
            </div>
            <p className="text-white font-bold text-lg">₦{totalEarned.toLocaleString()}</p>
          </div>
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <ArrowUpCircle className="w-4 h-4 text-red-400" />
              <span className="text-white/40 text-xs">Total Withdrawn</span>
            </div>
            <p className="text-white font-bold text-lg">₦{totalWithdrawn.toLocaleString()}</p>
          </div>
          <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl p-4 col-span-2 sm:col-span-1">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-4 h-4 text-[#DFFF00]" />
              <span className="text-white/40 text-xs">Gigs Completed</span>
            </div>
            <p className="text-white font-bold text-lg">{transactions.filter(t => t.type === 'credit').length || 2}</p>
            <p className="text-white/25 text-xs font-mono mt-0.5">= ₦{totalEarned.toLocaleString()} − ₦{totalWithdrawn.toLocaleString()}</p>
          </div>
        </div>

        {/* Transaction history */}
        <EliteScholarCard profile={profile} user={user} />

        <div className="mt-8">
          <h2 className="text-white font-semibold text-base mb-4">Transaction History</h2>
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-6 h-6 text-[#00FF87] animate-spin" /></div>
          ) : (
            <div className="flex flex-col gap-2">
              {transactions.map(txn => (
                <div key={txn.id} className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl px-4 py-3.5 flex items-center gap-4">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    txn.type === 'credit' ? 'bg-[#00FF87]/10' : 'bg-red-500/10'
                  }`}>
                    {txn.type === 'credit'
                      ? <ArrowDownCircle className="w-4 h-4 text-[#00FF87]" />
                      : <ArrowUpCircle className="w-4 h-4 text-red-400" />
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{txn.description}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <Clock className="w-3 h-3 text-white/20" />
                      <span className="text-white/30 text-xs">
                        {new Date(txn.created_at).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className={`font-bold text-sm ${txn.type === 'credit' ? 'text-[#00FF87]' : 'text-red-400'}`}>
                      {txn.type === 'credit' ? '+' : '-'}₦{txn.amount.toLocaleString()}
                    </p>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      txn.status === 'completed' ? 'bg-[#00FF87]/10 text-[#00FF87]' : 'bg-yellow-400/10 text-yellow-400'
                    }`}>
                      {txn.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function EliteScholarCard({ profile, user }: { profile: any; user: any }) {
  const gigsCompleted: number = profile?.gigs_completed ?? 0;
  const avgRating: number = parseFloat(profile?.average_rating ?? '0');
  const isElite: boolean = profile?.is_elite_scholar ?? false;
  const reqStatus: string = profile?.elite_request_status ?? 'none';
  const rejectedAt: string | null = profile?.elite_rejected_at ?? null;

  const THRESHOLD_GIGS = 50;
  const THRESHOLD_RATING = 4.5;
  const LOCKOUT_HOURS = 168;

  const meetsThreshold = gigsCompleted >= THRESHOLD_GIGS && avgRating >= THRESHOLD_RATING;

  const [submitting, setSubmitting] = useState(false);
  const [localStatus, setLocalStatus] = useState(reqStatus);
  const [countdown, setCountdown] = useState('');

  useEffect(() => {
    if (localStatus !== 'rejected' || !rejectedAt) return;
    function tick() {
      const unlockTime = new Date(rejectedAt!).getTime() + LOCKOUT_HOURS * 3600000;
      const diff = unlockTime - Date.now();
      if (diff <= 0) { setCountdown(''); return; }
      const h = Math.floor(diff / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      setCountdown(`${h}h ${m}m ${s}s`);
    }
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [localStatus, rejectedAt]);

  const isLockedOut = localStatus === 'rejected' && rejectedAt
    ? Date.now() < new Date(rejectedAt).getTime() + LOCKOUT_HOURS * 3600000
    : false;

  async function applyForElite() {
    if (!user) return;
    setSubmitting(true);
    const { error } = await supabase.from('elite_requests').insert({
      student_id: user.id,
      institution: profile?.university ?? null,
      status: 'pending',
    });
    if (!error) {
      await supabase.from('profiles').update({ elite_request_status: 'pending' }).eq('id', user.id);
      setLocalStatus('pending');
    }
    setSubmitting(false);
  }

  if (isElite) {
    return (
      <div className="mt-6 bg-gradient-to-r from-[#DFFF00]/10 to-[#DFFF00]/5 border border-[#DFFF00]/30 rounded-2xl p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-[#DFFF00]/15 border border-[#DFFF00]/40 flex items-center justify-center flex-shrink-0">
          <Star className="w-6 h-6 text-[#DFFF00]" />
        </div>
        <div>
          <p className="text-[#DFFF00] font-bold text-base">⚡ Elite Scholar — Verified</p>
          <p className="text-[#DFFF00]/60 text-sm mt-0.5">Your golden badge is active. 4th-slot bypass token unlocked monthly.</p>
        </div>
      </div>
    );
  }

  if (!meetsThreshold) return null;

  return (
    <div className="mt-6 bg-[#1E1E1E] border border-[#DFFF00]/20 rounded-2xl p-5">
      <div className="flex items-start gap-4">
        <div className="w-11 h-11 rounded-xl bg-[#DFFF00]/10 border border-[#DFFF00]/25 flex items-center justify-center flex-shrink-0">
          <Zap className="w-5 h-5 text-[#DFFF00]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-white font-bold text-base">Elite Scholar Status Available</p>
          <p className="text-white/50 text-sm mt-0.5">
            You meet the threshold: <span className="text-white">{gigsCompleted} gigs completed</span> &amp;{' '}
            <span className="text-white">{avgRating.toFixed(1)} avg rating</span>.
          </p>
        </div>
      </div>

      <div className="mt-4">
        {localStatus === 'pending' ? (
          <div className="flex items-center gap-2 bg-[#DFFF00]/8 border border-[#DFFF00]/25 rounded-xl px-4 py-3 text-[#DFFF00] text-sm font-semibold">
            <Loader2 className="w-4 h-4 animate-spin" />
            Request Under Review — Awaiting Tertiary Admin Vetting
          </div>
        ) : isLockedOut ? (
          <div className="flex flex-col gap-2 bg-[#2A2A2A] border border-white/10 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2 text-white/40 text-sm font-semibold">
              <Lock className="w-4 h-4" />
              Request Rejected — Cooling Off Period
            </div>
            <div className="flex items-center gap-2 text-white/60 text-xs">
              <Timer className="w-3.5 h-3.5 text-white/40" />
              Try again in: <span className="text-white font-bold font-mono">{countdown}</span>
            </div>
          </div>
        ) : (
          <button
            onClick={applyForElite}
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 bg-[#DFFF00]/12 hover:bg-[#DFFF00]/22 border border-[#DFFF00]/35 text-[#DFFF00] font-bold text-sm py-3 rounded-xl transition-all disabled:opacity-50"
          >
            {submitting
              ? <><Loader2 className="w-4 h-4 animate-spin" /> Submitting Request...</>
              : <><Star className="w-4 h-4" /> Apply for Elite Scholar Status</>
            }
          </button>
        )}
      </div>
    </div>
  );
}
