import React, { useEffect, useRef, useState } from 'react';
import {
  MessageSquare, Send, Shield, Lock, Users, Loader2, AlertTriangle,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

interface LoungeMessage {
  id: string;
  student_id: string;
  content: string;
  created_at: string;
  alias?: string;
  university?: string;
}

function getInitials(alias: string) {
  return alias
    .split(/[\s_]+/)
    .slice(0, 2)
    .map(p => p[0]?.toUpperCase() ?? '')
    .join('');
}

function avatarColor(alias: string) {
  const palette = [
    'bg-[#00FF87]/20 text-[#00FF87]',
    'bg-[#DFFF00]/20 text-[#DFFF00]',
    'bg-cyan-400/20 text-cyan-400',
    'bg-orange-400/20 text-orange-400',
    'bg-purple-400/20 text-purple-400',
  ];
  let h = 0;
  for (const c of alias) h = ((h << 5) - h) + c.charCodeAt(0);
  return palette[Math.abs(h) % palette.length];
}

export default function StudentLounge() {
  const { profile, user } = useAuth();
  const isStudent = profile?.role === 'student';

  const [messages, setMessages] = useState<LoungeMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  // Role gate — non-students see a blocked screen
  if (!isStudent) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-5 px-4">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
          <Lock className="w-8 h-8 text-red-400" />
        </div>
        <div className="text-center max-w-sm">
          <h2 className="text-white text-xl font-bold mb-2">Student Lounge — Restricted Zone</h2>
          <p className="text-white/40 text-sm leading-relaxed">
            This space is exclusively for verified student members. Business clients and institutional admins cannot access this channel.
          </p>
        </div>
      </div>
    );
  }

  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    async function loadMessages() {
      const { data } = await supabase
        .from('lounge_messages')
        .select('id, student_id, content, created_at, profiles(alias, university)')
        .order('created_at', { ascending: true })
        .limit(120);

      setMessages(
        (data ?? []).map((m: any) => ({
          id: m.id,
          student_id: m.student_id,
          content: m.content,
          created_at: m.created_at,
          alias: m.profiles?.alias ?? 'Anonymous',
          university: m.profiles?.university ?? null,
        }))
      );
      setLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    }
    loadMessages();

    // Real-time subscription
    const channel = supabase
      .channel('lounge')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'lounge_messages' }, async payload => {
        const { data: p } = await supabase
          .from('profiles')
          .select('alias, university')
          .eq('id', payload.new.student_id)
          .maybeSingle();
        setMessages(prev => [
          ...prev,
          {
            id: payload.new.id,
            student_id: payload.new.student_id,
            content: payload.new.content,
            created_at: payload.new.created_at,
            alias: p?.alias ?? 'Anonymous',
            university: p?.university ?? null,
          },
        ]);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 80);
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  async function sendMessage() {
    const text = input.trim();
    if (!text || !user) return;
    if (text.length > 500) { setError('Message too long (max 500 chars).'); return; }
    setSending(true);
    setError('');
    const { error: err } = await supabase.from('lounge_messages').insert({
      student_id: user.id,
      content: text,
    });
    if (err) setError(err.message);
    else setInput('');
    setSending(false);
  }

  function handleKey(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  const myAlias = profile?.alias ?? 'You';

  return (
    <div className="min-h-screen bg-[#121212] flex flex-col">
      {/* Header */}
      <div className="border-b border-[#2A2A2A] px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#00FF87]/10 border border-[#00FF87]/20 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-[#00FF87]" />
            </div>
            <div>
              <h1 className="text-white font-bold text-base">Student Lounge</h1>
              <p className="text-white/30 text-xs">All identities masked · Alias & Institution tags only</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-[#00FF87] text-xs font-mono">
            <Users className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Students only</span>
            <div className="w-1.5 h-1.5 rounded-full bg-[#00FF87] animate-pulse" />
          </div>
        </div>
      </div>

      {/* Alias notice */}
      <div className="bg-[#00FF87]/5 border-b border-[#00FF87]/10 px-4 py-2.5">
        <div className="max-w-3xl mx-auto flex items-center gap-2 text-xs text-[#00FF87]/60">
          <Shield className="w-3 h-3 flex-shrink-0" />
          You are posting as: <span className="text-[#00FF87] font-bold">{myAlias}</span>
          {profile?.university && <span className="text-white/20">· {profile.university}</span>}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-3xl mx-auto flex flex-col gap-4">
          {loading ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 text-[#00FF87] animate-spin" />
            </div>
          ) : messages.length === 0 ? (
            <div className="text-center py-16 text-white/30">
              <MessageSquare className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p className="text-sm">No messages yet. Start the conversation.</p>
            </div>
          ) : (
            messages.map(msg => {
              const isMine = msg.student_id === user?.id;
              const alias = msg.alias ?? 'Anonymous';
              return (
                <div key={msg.id} className={`flex items-start gap-3 ${isMine ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${avatarColor(alias)}`}>
                    {getInitials(alias)}
                  </div>
                  <div className={`max-w-[75%] ${isMine ? 'items-end' : ''} flex flex-col gap-1`}>
                    <div className={`flex items-center gap-2 ${isMine ? 'flex-row-reverse' : ''}`}>
                      <span className="text-white/70 text-xs font-semibold">{isMine ? 'You' : alias}</span>
                      {msg.university && (
                        <span className="text-white/20 text-xs bg-white/5 border border-white/8 px-1.5 py-0.5 rounded">
                          {msg.university.split(' ').slice(0, 2).join(' ')}
                        </span>
                      )}
                    </div>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words ${
                      isMine
                        ? 'bg-[#00FF87]/15 border border-[#00FF87]/20 text-white rounded-tr-none'
                        : 'bg-[#1E1E1E] border border-[#2A2A2A] text-white/80 rounded-tl-none'
                    }`}>
                      {msg.content}
                    </div>
                    <span className="text-white/20 text-xs">
                      {new Date(msg.created_at).toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input bar */}
      <div className="border-t border-[#2A2A2A] bg-[#121212] px-4 sm:px-6 py-4">
        <div className="max-w-3xl mx-auto">
          {error && (
            <div className="flex items-center gap-2 text-red-400 text-xs mb-2">
              <AlertTriangle className="w-3.5 h-3.5" />{error}
            </div>
          )}
          <div className="flex items-end gap-3">
            <textarea
              rows={1}
              placeholder="Message the lounge... (Enter to send)"
              value={input}
              onChange={e => { setInput(e.target.value); setError(''); }}
              onKeyDown={handleKey}
              className="flex-1 bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl px-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-[#00FF87]/50 resize-none max-h-28 overflow-y-auto"
              maxLength={500}
            />
            <button
              onClick={sendMessage}
              disabled={sending || !input.trim()}
              className="w-10 h-10 rounded-xl bg-[#00FF87] hover:bg-[#00FF87]/90 flex items-center justify-center flex-shrink-0 disabled:opacity-40 transition-all"
            >
              {sending
                ? <Loader2 className="w-4 h-4 text-[#121212] animate-spin" />
                : <Send className="w-4 h-4 text-[#121212]" />
              }
            </button>
          </div>
          <p className="text-white/15 text-xs mt-1.5 text-right">{input.length}/500</p>
        </div>
      </div>
    </div>
  );
}
