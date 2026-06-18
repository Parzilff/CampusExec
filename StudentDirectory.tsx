import React, { useEffect, useRef, useState } from 'react';
import {
  MessageCircle, Send, Lock, Loader2, AlertTriangle,
  Shield, ChevronLeft, X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import type { Profile } from '../lib/supabase';

interface DmMessage {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
}

interface ChatPanelProps {
  peerId: string;
  peerAlias: string;
  peerUniversity?: string;
  isContractChat?: boolean;
  onClose: () => void;
}

export function ChatPanel({ peerId, peerAlias, peerUniversity, isContractChat = false, onClose }: ChatPanelProps) {
  const { user } = useAuth();
  const [messages, setMessages] = useState<DmMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    async function load() {
      const { data } = await supabase
        .from('direct_messages')
        .select('*')
        .or(`and(sender_id.eq.${user!.id},receiver_id.eq.${peerId}),and(sender_id.eq.${peerId},receiver_id.eq.${user!.id})`)
        .order('created_at', { ascending: true });
      setMessages(data ?? []);
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
    }
    load();

    const channel = supabase
      .channel(`dm-${[user.id, peerId].sort().join('-')}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'direct_messages' }, payload => {
        const m = payload.new as DmMessage;
        if ((m.sender_id === user.id && m.receiver_id === peerId) ||
            (m.sender_id === peerId && m.receiver_id === user.id)) {
          setMessages(prev => [...prev, m]);
          setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [user, peerId]);

  async function send() {
    const text = input.trim();
    if (!text || !user) return;
    setSending(true); setError('');
    const { error: e } = await supabase.from('direct_messages').insert({
      sender_id: user.id,
      receiver_id: peerId,
      content: text,
    });
    if (e) setError(e.message);
    else setInput('');
    setSending(false);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0A]/95 backdrop-blur-xl flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl flex flex-col shadow-2xl" style={{ height: '580px' }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[#2A2A2A]">
          <div className="w-9 h-9 rounded-full bg-[#00FF87]/10 border border-[#00FF87]/20 flex items-center justify-center flex-shrink-0">
            <MessageCircle className="w-4 h-4 text-[#00FF87]" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white/40 text-xs">
              {isContractChat ? 'Contract Chat — Alias Protected' : 'Connected to:'}
            </p>
            <p className="text-white font-bold text-sm truncate">{peerAlias}</p>
            {peerUniversity && (
              <p className="text-white/30 text-xs truncate">{peerUniversity}</p>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-[#00FF87]/50 text-xs flex-shrink-0">
            <Shield className="w-3 h-3" />
            <span>Alias Masked</span>
          </div>
          <button onClick={onClose} className="w-7 h-7 rounded-lg bg-[#2A2A2A] flex items-center justify-center text-white/30 hover:text-white flex-shrink-0">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
          {loading ? (
            <div className="flex justify-center py-8"><Loader2 className="w-5 h-5 text-[#00FF87] animate-spin" /></div>
          ) : messages.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center gap-2 text-white/30">
              <MessageCircle className="w-8 h-8 opacity-30 mx-auto" />
              <p className="text-sm">No messages yet. Say hello!</p>
            </div>
          ) : (
            messages.map(m => {
              const isMine = m.sender_id === user?.id;
              return (
                <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[75%] px-3.5 py-2 rounded-xl text-sm leading-relaxed break-words ${
                    isMine
                      ? 'bg-[#00FF87]/15 border border-[#00FF87]/20 text-white rounded-br-none'
                      : 'bg-[#2A2A2A] border border-white/5 text-white/80 rounded-bl-none'
                  }`}>
                    {m.content}
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-[#2A2A2A]">
          {error && <p className="text-red-400 text-xs mb-2 flex items-center gap-1"><AlertTriangle className="w-3 h-3" />{error}</p>}
          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Type a message..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              className="flex-1 bg-[#121212] border border-[#2A2A2A] rounded-lg px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#00FF87]/50"
              maxLength={1000}
            />
            <button
              onClick={send}
              disabled={sending || !input.trim()}
              className="w-9 h-9 rounded-lg bg-[#00FF87] flex items-center justify-center disabled:opacity-40 hover:bg-[#00FF87]/90 transition-all flex-shrink-0"
            >
              {sending ? <Loader2 className="w-4 h-4 text-[#121212] animate-spin" /> : <Send className="w-4 h-4 text-[#121212]" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface StudentDirectoryProps {
  onNavigate?: (page: string) => void;
}

export default function StudentDirectory({ onNavigate }: StudentDirectoryProps) {
  const { profile: myProfile, user } = useAuth();
  const isStudent = myProfile?.role === 'student';
  const isClient = myProfile?.role === 'client';

  const [students, setStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [chatTarget, setChatTarget] = useState<Profile | null>(null);

  useEffect(() => {
    supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .neq('id', user?.id ?? '')
      .limit(30)
      .then(({ data }) => {
        setStudents(data ?? []);
        setLoading(false);
      });
  }, [user]);

  if (isClient) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-5 px-4">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
          <Lock className="w-8 h-8 text-red-400" />
        </div>
        <div className="text-center max-w-sm">
          <h2 className="text-white text-xl font-bold mb-2">Access Restricted</h2>
          <p className="text-white/40 text-sm leading-relaxed">
            Client accounts cannot browse the student directory. You may only communicate with students who have submitted a proposal to one of your posted gigs.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#121212] pb-16">
      {chatTarget && (
        <ChatPanel
          peerId={chatTarget.id}
          peerAlias={chatTarget.alias ?? 'Anonymous Scholar'}
          peerUniversity={chatTarget.university ?? undefined}
          onClose={() => setChatTarget(null)}
        />
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Student Directory</h1>
            <p className="text-white/40 text-sm mt-0.5">All profiles shown by public alias only</p>
          </div>
          <div className="flex items-center gap-2 text-[#00FF87] text-xs font-mono">
            <Shield className="w-3.5 h-3.5" />
            Identities protected
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-6 h-6 text-[#00FF87] animate-spin" /></div>
        ) : students.length === 0 ? (
          <div className="text-center py-16 text-white/30">
            <p>No other students found yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {students.map(student => (
              <div key={student.id} className="bg-[#1E1E1E] border border-[#2A2A2A] rounded-2xl p-4 flex items-center gap-4 hover:border-white/10 transition-colors">
                <div className="w-11 h-11 rounded-full bg-[#00FF87]/10 border border-[#00FF87]/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-[#00FF87] font-bold text-sm">
                    {(student.alias ?? 'A').split(/[\s_]+/).slice(0, 2).map((p: string) => p[0]).join('').toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold text-sm truncate">{student.alias ?? 'Anonymous Scholar'}</p>
                  {student.university && (
                    <p className="text-white/40 text-xs truncate">{student.university}</p>
                  )}
                  {student.is_elite_scholar && (
                    <span className="inline-flex items-center gap-1 text-xs text-[#DFFF00] font-semibold mt-0.5">
                      ⚡ Elite Scholar
                    </span>
                  )}
                </div>
                {isStudent && (
                  <button
                    onClick={() => setChatTarget(student)}
                    className="flex items-center gap-1.5 bg-[#00FF87]/10 hover:bg-[#00FF87]/20 border border-[#00FF87]/25 text-[#00FF87] text-xs font-semibold px-3 py-1.5 rounded-lg transition-all flex-shrink-0"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Message
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
