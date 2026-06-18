import React, { useState, useRef, useEffect } from 'react';
import { ChevronDown, CheckCircle, AlertTriangle } from 'lucide-react';

export interface NucInstitution {
  name: string;
  domains: string[];
}

export const NUC_INSTITUTIONS: NucInstitution[] = [
  { name: 'The Polytechnic of Ibadan',     domains: ['polyibadan.edu.ng'] },
  { name: 'University of Ibadan',           domains: ['ui.edu.ng'] },
  { name: 'University of Lagos',            domains: ['unilag.edu.ng'] },
  { name: 'Obafemi Awolowo University',     domains: ['oauife.edu.ng'] },
  { name: 'University of Nigeria Nsukka',   domains: ['unn.edu.ng'] },
  { name: 'Ahmadu Bello University',        domains: ['abu.edu.ng'] },
  { name: 'University of Benin',            domains: ['uniben.edu.ng'] },
  { name: 'Lagos State University',         domains: ['lasu.edu.ng'] },
  { name: 'Federal University of Technology Akure', domains: ['futa.edu.ng'] },
  { name: 'Covenant University',            domains: ['covenantuniversity.edu.ng'] },
];

// Fuzzy: returns best match if any token in `input` fuzzy-matches the institution name
function fuzzyMatch(input: string): NucInstitution | null {
  const q = input.toLowerCase().trim();
  if (!q) return null;

  // Exact name match first
  const exact = NUC_INSTITUTIONS.find(i => i.name.toLowerCase() === q);
  if (exact) return exact;

  // Acronym check: UI → University of Ibadan, ABU → Ahmadu Bello, etc.
  const acronymMap: Record<string, string> = {
    'ui':     'University of Ibadan',
    'unilag': 'University of Lagos',
    'oau':    'Obafemi Awolowo University',
    'oauife': 'Obafemi Awolowo University',
    'unn':    'University of Nigeria Nsukka',
    'abu':    'Ahmadu Bello University',
    'uniben': 'University of Benin',
    'lasu':   'Lagos State University',
    'futa':   'Federal University of Technology Akure',
    'cu':     'Covenant University',
    'polyibadan': 'The Polytechnic of Ibadan',
  };
  if (acronymMap[q]) {
    return NUC_INSTITUTIONS.find(i => i.name === acronymMap[q]) ?? null;
  }

  // Substring / token overlap scoring
  const tokens = q.split(/\s+/);
  let bestScore = 0;
  let bestMatch: NucInstitution | null = null;

  for (const inst of NUC_INSTITUTIONS) {
    const instLower = inst.name.toLowerCase();
    let score = 0;
    for (const token of tokens) {
      if (token.length >= 2 && instLower.includes(token)) score += token.length;
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = inst;
    }
  }

  // Require a minimum overlap score relative to query length
  return bestScore >= Math.max(3, Math.floor(q.length * 0.4)) ? bestMatch : null;
}

interface InstitutionComboboxProps {
  value: string;
  onChange: (value: string) => void;
  onValidated: (inst: NucInstitution | null) => void;
  placeholder?: string;
  error?: string;
}

export function InstitutionCombobox({
  value,
  onChange,
  onValidated,
  placeholder = 'Search institution...',
  error: externalError,
}: InstitutionComboboxProps) {
  const [open, setOpen] = useState(false);
  const [internalError, setInternalError] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = value.trim().length >= 1
    ? NUC_INSTITUTIONS.filter(i => i.name.toLowerCase().includes(value.toLowerCase()))
    : NUC_INSTITUTIONS;

  const isExactMatch = NUC_INSTITUTIONS.some(i => i.name === value);
  const error = externalError || internalError;

  // Close on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  function handleBlur() {
    if (!value.trim()) return;
    if (isExactMatch) { setInternalError(''); return; }

    const match = fuzzyMatch(value);
    if (match) {
      onChange(match.name);
      onValidated(match);
      setInternalError('');
    } else {
      onValidated(null);
      setInternalError('Institution not recognized in official NUC/NBTE databases.');
    }
    setOpen(false);
  }

  function select(inst: NucInstitution) {
    onChange(inst.name);
    onValidated(inst);
    setInternalError('');
    setOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={e => { onChange(e.target.value); setOpen(true); setInternalError(''); }}
          onFocus={() => setOpen(true)}
          onBlur={handleBlur}
          className={`input-field pr-9 ${error ? 'border-red-500/70 focus:border-red-500' : isExactMatch ? 'border-[#00FF87]/50' : ''}`}
          autoComplete="off"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          {isExactMatch
            ? <CheckCircle className="w-4 h-4 text-[#00FF87]" />
            : <ChevronDown className={`w-4 h-4 text-white/30 transition-transform ${open ? 'rotate-180' : ''}`} />
          }
        </div>
      </div>

      {/* Dropdown */}
      {open && filtered.length > 0 && (
        <div className="absolute z-50 top-full mt-1 w-full bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl shadow-xl overflow-hidden max-h-52 overflow-y-auto">
          {filtered.map(inst => (
            <button
              key={inst.name}
              type="button"
              onMouseDown={() => select(inst)}
              className="w-full text-left px-4 py-2.5 text-sm hover:bg-[#2A2A2A] transition-colors"
            >
              <p className="text-white font-medium">{inst.name}</p>
              <p className="text-white/30 text-xs font-mono">{inst.domains[0]}</p>
            </button>
          ))}
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex items-center gap-1.5 mt-1.5 text-red-400 text-xs">
          <AlertTriangle className="w-3 h-3 flex-shrink-0" />
          <span>❌ {error}</span>
        </div>
      )}
    </div>
  );
}

/** Validates that an email's domain matches the institution's allowed domains */
export function validateEmailDomain(email: string, inst: NucInstitution | null): boolean {
  if (!inst) return false;
  const domain = email.split('@')[1]?.toLowerCase() ?? '';
  return inst.domains.some(d => domain === d || domain.endsWith('.' + d));
}
