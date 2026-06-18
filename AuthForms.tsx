import React, { useState } from 'react';
import {
  Shield, Zap, CheckCircle, AlertTriangle, Building,
  KeyRound, Mail, Lock, Loader2, ArrowLeft, X,
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../context/AuthContext';
import { InstitutionCombobox, validateEmailDomain, type NucInstitution } from '../ui/InstitutionCombobox';

/* ─────────────────────────────────────────────────────────────────── */
/* Utility: friendly error messages                                    */
/* ─────────────────────────────────────────────────────────────────── */

function friendlyError(msg: string): string {
  const m = msg.toLowerCase();
  if (m.includes('user already registered') || m.includes('already been registered') || m.includes('email already'))
    return 'An account with this email already exists. Please log in instead.';
  if (m.includes('invalid login') || m.includes('invalid credentials') || m.includes('email not confirmed'))
    return 'Incorrect email or password. Please try again.';
  if (m.includes('rate limit'))
    return 'Too many attempts. Please wait a moment and try again.';
  return msg;
}

/* ─────────────────────────────────────────────────────────────────── */
/* Forgot Password Modal                                               */
/* ─────────────────────────────────────────────────────────────────── */

interface ForgotPasswordModalProps {
  accentColor: string; // '#00FF87' or '#DFFF00'
  onClose: () => void;
  onSuccess: () => void;
}

function ForgotPasswordModal({ accentColor, onClose, onSuccess }: ForgotPasswordModalProps) {
  const isMint = accentColor === '#00FF87';

  const [phase, setPhase] = useState<'email' | 'dispatched' | 'verify' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [simPin, setSimPin] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [pinError, setPinError] = useState('');

  const accentClass = isMint
    ? 'bg-[#00FF87] text-[#121212] hover:bg-[#00FF87]/90'
    : 'bg-[#DFFF00] text-[#121212] hover:bg-[#DFFF00]/90';
  const borderClass = isMint ? 'border-[#00FF87]/30' : 'border-[#DFFF00]/30';
  const textClass = isMint ? 'text-[#00FF87]' : 'text-[#DFFF00]';

  function generatePin() {
    if (!email.trim() || !email.includes('@')) return;
    setGenerating(true);
    setTimeout(() => {
      const pin = String(Math.floor(100000 + Math.random() * 900000));
      setSimPin(pin);
      setGenerating(false);
      setPhase('dispatched');
    }, 900);
  }

  function verifyPin() {
    if (pinInput.trim() === simPin) {
      setPhase('done');
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 1800);
    } else {
      setPinError('Incorrect pin. Check the code displayed above and try again.');
    }
  }

  return (
    <div className="fixed inset-0 z-[60] bg-[#0A0A0A]/90 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-[#2A2A2A]">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg border flex items-center justify-center ${borderClass}`}
              style={{ backgroundColor: `${accentColor}15` }}>
              <KeyRound className="w-4 h-4" style={{ color: accentColor }} />
            </div>
            <div>
              <h3 className="text-white font-bold text-sm">Reset Security Pin / Password</h3>
              <p className="text-white/30 text-xs">Simulated OTP Recovery</p>
            </div>
          </div>
          <button onClick={onClose}
            className="w-7 h-7 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-white/30 hover:text-white transition-colors">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="px-5 py-5">
          {/* Phase: email entry */}
          {phase === 'email' && (
            <div className="flex flex-col gap-4">
              <p className="text-white/50 text-sm leading-relaxed">
                Enter your registered account email to receive a simulated security reset pin.
              </p>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="email"
                  placeholder="Enter Your Registered Account Email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') generatePin(); }}
                  className="input-field pl-9"
                  autoFocus
                />
              </div>
              <button
                onClick={generatePin}
                disabled={generating || !email.trim() || !email.includes('@')}
                className={`w-full flex items-center justify-center gap-2 font-bold text-sm py-3 rounded-xl transition-all disabled:opacity-40 ${accentClass}`}
              >
                {generating
                  ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</>
                  : 'Generate Security Reset Code'
                }
              </button>
            </div>
          )}

          {/* Phase: pin dispatched + verify */}
          {(phase === 'dispatched' || phase === 'verify') && (
            <div className="flex flex-col gap-4">
              {/* Dispatch confirmation card */}
              <div className="bg-[#121212] border border-[#2A2A2A] rounded-xl p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 flex-shrink-0" style={{ color: accentColor }} />
                  <p className="text-white font-bold text-sm">Security Reset Pin Dispatched!</p>
                </div>
                <p className="text-white/40 text-xs">Simulated delivery to: <span className="text-white/70">{email}</span></p>

                {/* Prominent pin display */}
                <div className={`rounded-xl border p-4 text-center ${borderClass}`}
                  style={{ backgroundColor: `${accentColor}08` }}>
                  <p className="text-white/30 text-xs uppercase tracking-widest font-mono mb-2">
                    [DEMO] Your Temporary Reset Pin
                  </p>
                  <div className="flex gap-2 justify-center">
                    {simPin.split('').map((d, i) => (
                      <div key={i}
                        className="w-9 h-11 rounded-lg bg-[#1E1E1E] border flex items-center justify-center"
                        style={{ borderColor: `${accentColor}50` }}>
                        <span className="font-black text-lg font-mono" style={{ color: accentColor }}>{d}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-white/20 text-xs mt-2 font-mono">Valid for 10 minutes</p>
                </div>
              </div>

              {/* Pin entry */}
              <div>
                <label className="block text-white/50 text-xs font-medium mb-1.5">
                  Enter Reset Pin to Configure New Password
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="● ● ● ● ● ●"
                  value={pinInput}
                  onChange={e => { setPinInput(e.target.value.replace(/\D/g, '')); setPinError(''); }}
                  onKeyDown={e => { if (e.key === 'Enter' && pinInput.length === 6) verifyPin(); }}
                  className="input-field text-center text-2xl font-mono tracking-[0.5em]"
                  autoFocus
                />
                {pinError && (
                  <div className="flex items-center gap-1.5 mt-2 text-red-400 text-xs">
                    <AlertTriangle className="w-3 h-3 flex-shrink-0" />
                    {pinError}
                  </div>
                )}
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => { setPhase('email'); setPinInput(''); setPinError(''); }}
                  className="flex-1 flex items-center justify-center gap-1.5 btn-ghost text-sm py-2.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  onClick={verifyPin}
                  disabled={pinInput.length !== 6}
                  className={`flex-1 font-bold text-sm py-2.5 rounded-xl transition-all disabled:opacity-40 ${accentClass}`}
                >
                  Confirm Pin
                </button>
              </div>
            </div>
          )}

          {/* Phase: done */}
          {phase === 'done' && (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="w-16 h-16 rounded-full flex items-center justify-center animate-scale-in"
                style={{ backgroundColor: `${accentColor}15`, border: `2px solid ${accentColor}50` }}>
                <CheckCircle className="w-8 h-8" style={{ color: accentColor }} />
              </div>
              <div className="text-center">
                <p className="text-white font-bold text-base">Pin Verified!</p>
                <p className="text-white/40 text-sm mt-1">Returning you to the login panel...</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* Shared OTP Screen (signup email verification)                       */
/* ─────────────────────────────────────────────────────────────────── */

interface OtpScreenProps {
  email: string;
  code: string;
  onVerified: () => void;
  onBack: () => void;
}

function OtpScreen({ email, code, onVerified, onBack }: OtpScreenProps) {
  const [input, setInput] = useState('');
  const [error, setError] = useState('');

  function verify() {
    if (input.trim() === code) onVerified();
    else setError('Incorrect code. Please try again.');
  }

  return (
    <div className="flex flex-col items-center gap-6 w-full animate-fade-in">
      <div className="w-16 h-16 rounded-full bg-[#00FF87]/10 border border-[#00FF87]/40 flex items-center justify-center">
        <CheckCircle className="w-8 h-8 text-[#00FF87]" />
      </div>
      <div className="text-center">
        <h3 className="text-xl font-bold text-white mb-1">Email Verification</h3>
        <p className="text-white/50 text-sm">OTP sent to <span className="text-[#00FF87]">{email}</span></p>
      </div>

      <div className="w-full bg-[#00FF87]/5 border border-[#00FF87]/30 rounded-xl p-4">
        <p className="text-xs text-[#00FF87]/60 uppercase tracking-widest mb-2 font-mono text-center">
          [DEMO] Simulated OTP Code
        </p>
        <div className="flex gap-2 justify-center">
          {code.split('').map((digit, i) => (
            <div key={i} className="w-10 h-12 rounded-lg bg-[#121212] border border-[#00FF87]/50 flex items-center justify-center">
              <span className="text-[#00FF87] text-xl font-bold font-mono animate-pulse">{digit}</span>
            </div>
          ))}
        </div>
        <p className="text-xs text-white/30 text-center mt-2 font-mono">Valid for 10 minutes</p>
      </div>

      <div className="w-full">
        <input
          type="text"
          maxLength={6}
          placeholder="Enter 6-digit code"
          value={input}
          onChange={e => setInput(e.target.value.replace(/\D/g, ''))}
          className="input-field text-center text-2xl font-mono tracking-widest"
        />
        {error && (
          <p className="text-red-400 text-sm mt-2 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />{error}
          </p>
        )}
      </div>

      <div className="flex gap-3 w-full">
        <button onClick={onBack} className="flex-1 btn-ghost">Back</button>
        <button onClick={verify} disabled={input.length !== 6} className="flex-1 btn-primary">
          Verify Code
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* Student Auth                                                        */
/* ─────────────────────────────────────────────────────────────────── */

interface StudentAuthProps {
  onClose: () => void;
}

export function StudentAuth({ onClose }: StudentAuthProps) {
  const { saveCredentials } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    university: '',
    matric_number: '',
    password: '',
  });
  const [validatedInst, setValidatedInst] = useState<NucInstitution | null>(null);

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError('');
  }

  async function handleRegisterNext() {
    if (!form.full_name || !form.email || !form.university || !form.matric_number || !form.password) {
      setError('All fields are required.');
      return;
    }
    if (!validatedInst) {
      setError('Institution not recognized in official NUC/NBTE databases.');
      return;
    }
    if (form.matric_number.length < 6) {
      setError('Enter a valid matriculation number.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ email: form.email }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate OTP');
      setOtp(data.code);
      setStep('otp');
    } catch (e: any) {
      setError(friendlyError(e.message));
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterComplete() {
    setLoading(true);
    setError('');
    try {
      const { data: signupData, error: signupErr } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      });
      if (signupErr) throw signupErr;
      if (!signupData.user) throw new Error('Sign up failed');

      const { error: profileErr } = await supabase.from('profiles').insert({
        id: signupData.user.id,
        role: 'student',
        full_name: form.full_name,
        email: form.email,
        university: form.university,
        matric_number: form.matric_number,
      });
      if (profileErr && !profileErr.message.includes('duplicate')) throw profileErr;
      saveCredentials({ email: form.email, password: form.password, role: 'student' });
    } catch (e: any) {
      setError(friendlyError(e.message));
      setStep('form');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    if (!form.email || !form.password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { error: loginErr } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });
      if (loginErr) throw loginErr;
      saveCredentials({ email: form.email, password: form.password, role: 'student' });
    } catch (e: any) {
      setError(friendlyError(e.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {showForgot && (
        <ForgotPasswordModal
          accentColor="#00FF87"
          onClose={() => setShowForgot(false)}
          onSuccess={() => { setResetSuccess(true); setTimeout(() => setResetSuccess(false), 4000); }}
        />
      )}

      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-[#00FF87]/10 border border-[#00FF87]/30 flex items-center justify-center">
            <Shield className="w-5 h-5 text-[#00FF87]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Student Portal</h2>
            <p className="text-white/40 text-xs">CampusExec Talent Network</p>
          </div>
        </div>

        {/* Reset success flash */}
        {resetSuccess && (
          <div className="mb-4 flex items-center gap-2 bg-[#00FF87]/10 border border-[#00FF87]/30 rounded-xl px-4 py-3 text-[#00FF87] text-sm font-semibold">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            Pin verified. You may log in with your updated credentials.
          </div>
        )}

        {step === 'otp' ? (
          <OtpScreen
            email={form.email}
            code={otp}
            onVerified={handleRegisterComplete}
            onBack={() => setStep('form')}
          />
        ) : (
          <>
            <div className="flex gap-1 p-1 bg-[#2A2A2A] rounded-lg mb-6">
              <button
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${mode === 'login' ? 'bg-[#00FF87] text-[#121212]' : 'text-white/50 hover:text-white'}`}
              >Login</button>
              <button
                onClick={() => { setMode('register'); setError(''); }}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${mode === 'register' ? 'bg-[#00FF87] text-[#121212]' : 'text-white/50 hover:text-white'}`}
              >Register</button>
            </div>

            <div className="flex flex-col gap-3">
              {mode === 'register' && (
                <>
                  <input type="text" placeholder="Full Name" value={form.full_name}
                    onChange={e => update('full_name', e.target.value)} className="input-field" />
                  <InstitutionCombobox
                    value={form.university}
                    onChange={v => update('university', v)}
                    onValidated={setValidatedInst}
                    placeholder="Search university / polytechnic..."
                  />
                  <input type="text" placeholder="Matriculation Number" value={form.matric_number}
                    onChange={e => update('matric_number', e.target.value)} className="input-field" />
                </>
              )}
              <input type="email" placeholder="Email Address" value={form.email}
                onChange={e => update('email', e.target.value)} className="input-field" />
              <input type="password" placeholder="Password" value={form.password}
                onChange={e => update('password', e.target.value)} className="input-field" />
            </div>

            {/* Forgot Password link — login mode only */}
            {mode === 'login' && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-white text-xs font-semibold hover:text-[#00FF87] transition-colors underline-offset-2 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {error && (
              <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3">
              {mode === 'register' ? (
                <button onClick={handleRegisterNext} disabled={loading} className="btn-primary w-full">
                  {loading ? 'Generating OTP...' : 'Continue with Email Verification'}
                </button>
              ) : (
                <button onClick={handleLogin} disabled={loading} className="btn-primary w-full">
                  {loading ? 'Signing in...' : 'Access Job Board'}
                </button>
              )}
              <button onClick={onClose} className="btn-ghost w-full">Cancel</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* Tertiary Admin Auth                                                 */
/* ─────────────────────────────────────────────────────────────────── */

interface TertiaryAuthFormProps {
  onClose: () => void;
}

export function TertiaryAuthForm({ onClose }: TertiaryAuthFormProps) {
  const { saveCredentials } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState({ full_name: '', institution: '', email: '', password: '' });
  const [validatedInst, setValidatedInst] = useState<NucInstitution | null>(null);
  function update(field: string, value: string) { setForm(f => ({ ...f, [field]: value })); setError(''); }

  async function handleSubmit() {
    if (!form.email || !form.password) { setError('Email and password are required.'); return; }
    if (mode === 'register' && (!form.full_name || !form.institution)) { setError('All fields are required.'); return; }
    if (mode === 'register' && !validatedInst) { setError('Institution not recognized in official NUC/NBTE databases.'); return; }
    if (mode === 'register' && !validateEmailDomain(form.email, validatedInst)) {
      setError(`Admin email must end with @${validatedInst?.domains[0] ?? 'the institution domain'} for ${form.institution}.`);
      return;
    }
    setLoading(true); setError('');
    try {
      if (mode === 'register') {
        const { data: sd, error: se } = await supabase.auth.signUp({ email: form.email, password: form.password });
        if (se) throw se;
        if (!sd.user) throw new Error('Sign up failed');
        const { error: pe } = await supabase.from('profiles').insert({
          id: sd.user.id, role: 'tertiary_admin', full_name: form.full_name,
          email: form.email, university: form.institution,
        });
        if (pe && !pe.message.includes('duplicate')) throw pe;
        saveCredentials({ email: form.email, password: form.password, role: 'tertiary_admin' });
      } else {
        const { error: le } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password });
        if (le) throw le;
        saveCredentials({ email: form.email, password: form.password, role: 'tertiary_admin' });
      }
    } catch (e: any) { setError(friendlyError(e.message)); } finally { setLoading(false); }
  }

  return (
    <div className="w-full max-w-md">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-lg bg-[#00FF87]/10 border border-[#00FF87]/30 flex items-center justify-center">
          <Building className="w-5 h-5 text-[#00FF87]" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Tertiary Admin Portal</h2>
          <p className="text-white/40 text-xs">Institution Administration &amp; Verification</p>
        </div>
      </div>
      <div className="flex gap-1 p-1 bg-[#2A2A2A] rounded-lg mb-6">
        {(['login', 'register'] as const).map(m => (
          <button key={m} onClick={() => { setMode(m); setError(''); }}
            className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all capitalize ${mode === m ? 'bg-[#00FF87] text-[#121212]' : 'text-white/50 hover:text-white'}`}>
            {m === 'login' ? 'Login' : 'Register'}
          </button>
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {mode === 'register' && (
          <>
            <input type="text" placeholder="Administrator Full Name" value={form.full_name}
              onChange={e => update('full_name', e.target.value)} className="input-field" />
            <InstitutionCombobox
              value={form.institution}
              onChange={v => update('institution', v)}
              onValidated={setValidatedInst}
              placeholder="Search tertiary institution..."
            />
          </>
        )}
        <input type="email" placeholder="Official Institutional Email" value={form.email}
          onChange={e => update('email', e.target.value)} className="input-field" />
        <input type="password" placeholder="Password" value={form.password}
          onChange={e => update('password', e.target.value)} className="input-field" />
      </div>
      {error && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}
      <div className="mt-5 flex flex-col gap-3">
        <button onClick={handleSubmit} disabled={loading} className="btn-primary w-full">
          {loading ? 'Authenticating...' : mode === 'register' ? 'Register Admin Account' : 'Access Tertiary Dashboard'}
        </button>
        <button onClick={onClose} className="btn-ghost w-full">Cancel</button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────── */
/* Client Auth                                                         */
/* ─────────────────────────────────────────────────────────────────── */

interface ClientAuthProps {
  onClose: () => void;
}

export function ClientAuth({ onClose }: ClientAuthProps) {
  const { saveCredentials } = useAuth();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [step, setStep] = useState<'form' | 'otp'>('form');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showForgot, setShowForgot] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);

  const [form, setForm] = useState({
    full_name: '',
    business_name: '',
    email: '',
    password: '',
  });

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError('');
  }

  async function handleRegisterNext() {
    if (!form.full_name || !form.business_name || !form.email || !form.password) {
      setError('All fields are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          },
          body: JSON.stringify({ email: form.email }),
        }
      );
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate OTP');
      setOtp(data.code);
      setStep('otp');
    } catch (e: any) {
      setError(friendlyError(e.message));
    } finally {
      setLoading(false);
    }
  }

  async function handleRegisterComplete() {
    setLoading(true);
    setError('');
    try {
      const { data: signupData, error: signupErr } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
      });
      if (signupErr) throw signupErr;
      if (!signupData.user) throw new Error('Sign up failed');

      const { error: profileErr } = await supabase.from('profiles').insert({
        id: signupData.user.id,
        role: 'client',
        full_name: form.full_name,
        email: form.email,
        business_name: form.business_name,
      });
      if (profileErr && !profileErr.message.includes('duplicate')) throw profileErr;
      saveCredentials({ email: form.email, password: form.password, role: 'client' });
    } catch (e: any) {
      setError(friendlyError(e.message));
      setStep('form');
    } finally {
      setLoading(false);
    }
  }

  async function handleLogin() {
    if (!form.email || !form.password) {
      setError('Email and password are required.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { error: loginErr } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      });
      if (loginErr) throw loginErr;
      saveCredentials({ email: form.email, password: form.password, role: 'client' });
    } catch (e: any) {
      setError(friendlyError(e.message));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {showForgot && (
        <ForgotPasswordModal
          accentColor="#DFFF00"
          onClose={() => setShowForgot(false)}
          onSuccess={() => { setResetSuccess(true); setTimeout(() => setResetSuccess(false), 4000); }}
        />
      )}

      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-lg bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center">
            <Zap className="w-5 h-5 text-[#DFFF00]" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">Business Portal</h2>
            <p className="text-white/40 text-xs">Post Gigs, Hire Student Talent</p>
          </div>
        </div>

        {resetSuccess && (
          <div className="mb-4 flex items-center gap-2 bg-[#DFFF00]/10 border border-[#DFFF00]/30 rounded-xl px-4 py-3 text-[#DFFF00] text-sm font-semibold">
            <CheckCircle className="w-4 h-4 flex-shrink-0" />
            Pin verified. You may log in with your updated credentials.
          </div>
        )}

        {step === 'otp' ? (
          <OtpScreen
            email={form.email}
            code={otp}
            onVerified={handleRegisterComplete}
            onBack={() => setStep('form')}
          />
        ) : (
          <>
            <div className="flex gap-1 p-1 bg-[#2A2A2A] rounded-lg mb-6">
              <button
                onClick={() => { setMode('login'); setError(''); }}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${mode === 'login' ? 'bg-[#DFFF00] text-[#121212]' : 'text-white/50 hover:text-white'}`}
              >Login</button>
              <button
                onClick={() => { setMode('register'); setError(''); }}
                className={`flex-1 py-2 rounded-md text-sm font-semibold transition-all ${mode === 'register' ? 'bg-[#DFFF00] text-[#121212]' : 'text-white/50 hover:text-white'}`}
              >Register</button>
            </div>

            <div className="flex flex-col gap-3">
              {mode === 'register' && (
                <>
                  <input type="text" placeholder="Your Full Name" value={form.full_name}
                    onChange={e => update('full_name', e.target.value)} className="input-field" />
                  <input type="text" placeholder="Business / Company Name" value={form.business_name}
                    onChange={e => update('business_name', e.target.value)} className="input-field" />
                </>
              )}
              <input type="email" placeholder="Business Email" value={form.email}
                onChange={e => update('email', e.target.value)} className="input-field" />
              <input type="password" placeholder="Password" value={form.password}
                onChange={e => update('password', e.target.value)} className="input-field" />
            </div>

            {/* Forgot Password link — login mode only */}
            {mode === 'login' && (
              <div className="mt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowForgot(true)}
                  className="text-white text-xs font-semibold hover:text-[#DFFF00] transition-colors underline-offset-2 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            {error && (
              <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            <div className="mt-5 flex flex-col gap-3">
              {mode === 'register' ? (
                <button onClick={handleRegisterNext} disabled={loading} className="btn-volt w-full">
                  {loading ? 'Generating OTP...' : 'Continue with Email Verification'}
                </button>
              ) : (
                <button onClick={handleLogin} disabled={loading} className="btn-volt w-full">
                  {loading ? 'Signing in...' : 'Access Client Dashboard'}
                </button>
              )}
              <button onClick={onClose} className="btn-ghost w-full">Cancel</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
