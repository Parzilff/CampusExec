import React, { useState } from 'react';
import { Briefcase, Plus, X, CheckCircle, Loader2, Tag, Clock, MapPin, AlertTriangle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['Development', 'Design', 'Marketing', 'Research', 'Writing', 'Other'];
const LOCATIONS = ['Samonda, Ibadan', 'Bodija, Ibadan', 'Challenge, Ibadan', 'UI Campus Area, Ibadan', 'Ring Road, Ibadan', 'Dugbe, Ibadan', 'Agodi, Ibadan'];
const ANONYMOUS_LABELS = ['Verified Tech Startup', 'Verified Fintech Company', 'Verified FoodTech Startup', 'Verified Education Company', 'Verified Logistics Startup', 'Verified E-Commerce Brand', 'Verified Media Agency'];

const DEFAULT_FORM = {
  title: '',
  description: '',
  category: '',
  location_area: '',
  budget: '',
  duration: '',
  skills_input: '',
  skills_required: [] as string[],
  anonymous_label: '',
};

export default function ClientGigPanel() {
  const { user, profile } = useAuth();
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  function update(field: string, value: string) {
    setForm(f => ({ ...f, [field]: value }));
    setError('');
  }

  function addSkill() {
    const skill = form.skills_input.trim();
    if (!skill || form.skills_required.includes(skill)) return;
    setForm(f => ({ ...f, skills_required: [...f.skills_required, skill], skills_input: '' }));
  }

  function removeSkill(skill: string) {
    setForm(f => ({ ...f, skills_required: f.skills_required.filter(s => s !== skill) }));
  }

  async function handleSubmit() {
    if (!form.title || !form.description || !form.category || !form.location_area || !form.budget || !form.duration) {
      setError('Please fill in all required fields.');
      return;
    }
    const budgetVal = parseFloat(form.budget);
    if (isNaN(budgetVal) || budgetVal < 1000) {
      setError('Budget must be at least ₦1,000.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const { error: insertErr } = await supabase.from('gigs').insert({
        client_id: user!.id,
        title: form.title,
        description: form.description,
        category: form.category,
        location_area: form.location_area,
        budget: budgetVal,
        duration: form.duration,
        skills_required: form.skills_required,
        anonymous_label: form.anonymous_label || 'Verified Business',
        status: 'open',
        funded_in_escrow: true,
      });

      if (insertErr) throw insertErr;
      setSuccess(true);
      setForm(DEFAULT_FORM);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center p-4">
        <div className="w-full max-w-sm bg-[#1E1E1E] border border-[#00FF87]/30 rounded-2xl p-8 text-center shadow-[0_0_60px_rgba(0,255,135,0.1)]">
          <div className="w-20 h-20 rounded-full bg-[#00FF87]/10 border border-[#00FF87]/30 flex items-center justify-center mx-auto mb-5">
            <CheckCircle className="w-10 h-10 text-[#00FF87]" />
          </div>
          <h2 className="text-white text-2xl font-bold mb-2">Gig Posted!</h2>
          <p className="text-white/40 text-sm leading-relaxed mb-6">
            Your gig is now live on the marketplace. Students can discover and apply. Funds will be locked in escrow when a match is confirmed.
          </p>
          <div className="bg-[#00FF87]/5 border border-[#00FF87]/20 rounded-xl p-3 mb-6">
            <p className="text-[#00FF87] text-xs font-mono">Escrow ID will be generated upon match confirmation</p>
          </div>
          <button onClick={() => setSuccess(false)} className="btn-volt w-full">Post Another Gig</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] pb-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center">
            <Briefcase className="w-5 h-5 text-[#DFFF00]" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Post a Gig</h1>
            <p className="text-white/40 text-sm">Hire verified student talent</p>
          </div>
        </div>

        <div className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-6 flex flex-col gap-5">
          {/* Escrow notice */}
          <div className="bg-[#00FF87]/5 border border-[#00FF87]/20 rounded-xl p-4 flex items-start gap-3">
            <div className="w-2 h-2 rounded-full bg-[#00FF87] flex-shrink-0 mt-1.5" />
            <p className="text-[#00FF87] text-xs leading-relaxed">
              <span className="font-bold">Escrow Protection Active:</span> Your payment will be locked in escrow after match confirmation. Students are guaranteed payment; you're protected until deliverables are approved.
            </p>
          </div>

          {/* Title */}
          <div>
            <label className="block text-white/60 text-xs font-medium mb-2">Gig Title <span className="text-red-400">*</span></label>
            <input type="text" placeholder="e.g. Build a Landing Page for SaaS Product"
              value={form.title} onChange={e => update('title', e.target.value)} className="input-field" />
          </div>

          {/* Description */}
          <div>
            <label className="block text-white/60 text-xs font-medium mb-2">Description <span className="text-red-400">*</span></label>
            <textarea
              placeholder="Describe the gig in detail: deliverables, requirements, tools needed..."
              value={form.description}
              onChange={e => update('description', e.target.value)}
              rows={4}
              className="input-field resize-none"
            />
          </div>

          {/* Category + Location */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-xs font-medium mb-2">
                <Tag className="w-3 h-3 inline mr-1" />Category <span className="text-red-400">*</span>
              </label>
              <select value={form.category} onChange={e => update('category', e.target.value)} className="input-field">
                <option value="">Select category</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-white/60 text-xs font-medium mb-2">
                <MapPin className="w-3 h-3 inline mr-1" />Location Area <span className="text-red-400">*</span>
              </label>
              <select value={form.location_area} onChange={e => update('location_area', e.target.value)} className="input-field">
                <option value="">Select area</option>
                {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Budget + Duration */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-white/60 text-xs font-medium mb-2">Budget (₦) <span className="text-red-400">*</span></label>
              <input type="number" placeholder="e.g. 25000"
                value={form.budget} onChange={e => update('budget', e.target.value)} className="input-field" min="1000" />
            </div>
            <div>
              <label className="block text-white/60 text-xs font-medium mb-2">
                <Clock className="w-3 h-3 inline mr-1" />Duration <span className="text-red-400">*</span>
              </label>
              <select value={form.duration} onChange={e => update('duration', e.target.value)} className="input-field">
                <option value="">Select timeline</option>
                {['1 day', '2 days', '3 days', '5 days', '1 week', '2 weeks', '1 month'].map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Anonymous label */}
          <div>
            <label className="block text-white/60 text-xs font-medium mb-2">How to display your business (anonymized)</label>
            <select value={form.anonymous_label} onChange={e => update('anonymous_label', e.target.value)} className="input-field">
              <option value="">Use default (Verified Business)</option>
              {ANONYMOUS_LABELS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <p className="text-white/20 text-xs mt-1">Your real business name is hidden from students until match is confirmed.</p>
          </div>

          {/* Skills */}
          <div>
            <label className="block text-white/60 text-xs font-medium mb-2">Required Skills</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add a skill..."
                value={form.skills_input}
                onChange={e => update('skills_input', e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addSkill()}
                className="input-field flex-1"
              />
              <button onClick={addSkill} className="flex-shrink-0 w-10 h-10 bg-[#2A2A2A] hover:bg-[#00FF87]/20 border border-[#3A3A3A] rounded-lg flex items-center justify-center text-white/50 hover:text-[#00FF87] transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            {form.skills_required.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.skills_required.map(skill => (
                  <span key={skill} className="flex items-center gap-1.5 bg-[#2A2A2A] border border-white/10 text-white/70 text-xs px-2.5 py-1 rounded-lg">
                    {skill}
                    <button onClick={() => removeSkill(skill)} className="text-white/30 hover:text-red-400">
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded-lg flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />
              <p className="text-red-400 text-sm">{error}</p>
            </div>
          )}

          <button onClick={handleSubmit} disabled={loading} className="btn-volt w-full flex items-center justify-center gap-2 text-base py-3.5">
            {loading ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Posting Gig...</>
            ) : (
              <><Briefcase className="w-5 h-5" /> Post Gig to Marketplace</>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
