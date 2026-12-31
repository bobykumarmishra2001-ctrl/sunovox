import { useEffect, useRef, useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Avatar from './Avatar';

const QUICK_REPLIES = {
  student: [
    'Thank you sir, practicing now!',
    'Can we cover this in today’s class?',
    'Please share the Google Meet link.',
  ],
  teacher: [
    'Great riyaz today! Keep it steady.',
    'Joining Google Meet in 2 minutes.',
    'Please send a 60-sec practice clip.',
  ],
  admin: [
    'Your next class is confirmed.',
    'Gentle reminder: fee renewal due soon.',
  ],
};

export default function ChatPanel() {
  const { role, students, teachers, activeStudentId, activeTeacherId, messages, sendMessage } =
    useApp();

  const student = students.find((s) => s.id === activeStudentId) ||
    students[0] || { id: 'pending', name: 'Student', teacherId: teachers[0]?.id };
  const teacher = teachers.find((t) => t.id === activeTeacherId) || teachers[0];

  // Build threads based on role
  const threads =
    role === 'student'
      ? [
          {
            id: `${student.id}-${student.teacherId}`,
            name: teachers.find((t) => t.id === student.teacherId)?.name || teacher.name,
            sub: teachers.find((t) => t.id === student.teacherId)?.specialty || 'Lead Mentor',
            avatar: teachers.find((t) => t.id === student.teacherId)?.avatar,
          },
        ]
      : role === 'teacher'
      ? students
          .filter((s) => s.teacherId === teacher.id)
          .map((s) => ({
            id: `${s.id}-${teacher.id}`,
            name: s.name,
            sub: `${s.course} · ${s.completedClasses}/${s.totalClasses} classes`,
            avatar: null,
          }))
      : students.map((s) => {
          const t = teachers.find((x) => x.id === s.teacherId) || teachers[0];
          return {
            id: `${s.id}-${t.id}`,
            name: s.name,
            sub: `Mentor: ${t.name}`,
            avatar: null,
          };
        });

  const [selectedThreadId, setSelectedThreadId] = useState(threads[0]?.id || 's1-t1');
  const [draft, setDraft] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (!threads.some((t) => t.id === selectedThreadId) && threads[0]) {
      setSelectedThreadId(threads[0].id);
    }
  }, [role, selectedThreadId, threads]);

  const threadMessages = messages.filter((m) => m.threadId === selectedThreadId);
  const currentThread = threads.find((t) => t.id === selectedThreadId) || threads[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages.length, selectedThreadId]);

  const handleSend = (e) => {
    e?.preventDefault();
    if (!draft.trim()) return;
    sendMessage(selectedThreadId, draft);
    setDraft('');
  };

  return (
    <div className="card overflow-hidden grid grid-cols-1 md:grid-cols-[290px_1fr] min-h-[540px] max-h-[72vh]">
      {/* Thread List */}
      <div className="border-b md:border-b-0 md:border-r border-ivory-200 bg-ivory-50 flex flex-col">
        <div className="px-4 py-3.5 border-b border-ivory-200">
          <div className="font-display text-sm font-bold text-ink">
            {role === 'student' ? 'Your Mentor' : 'Conversations'}
          </div>
          <div className="text-[11px] text-ink-muted mt-0.5">
            Direct feedback &amp; class reminders
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {threads.map((t) => {
            const last = [...messages].reverse().find((m) => m.threadId === t.id);
            const active = t.id === selectedThreadId;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedThreadId(t.id)}
                className={`w-full text-left flex items-start gap-3 rounded-xl p-3 transition-colors ${
                  active ? 'bg-white shadow-sm border border-ivory-300' : 'hover:bg-white/60 border border-transparent'
                }`}
              >
                <Avatar name={t.name} src={t.avatar} size="md" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink truncate">{t.name}</span>
                    <span className="h-2 w-2 rounded-full bg-conservatory-500 shrink-0" title="Online" />
                  </div>
                  <p className="text-xs text-ink-muted truncate mt-0.5">
                    {last ? last.body : t.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex flex-col bg-white min-h-[380px]">
        {currentThread && (
          <div className="px-5 py-3.5 border-b border-ivory-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Avatar name={currentThread.name} src={currentThread.avatar} size="md" />
              <div className="min-w-0">
                <div className="font-display text-sm font-bold text-ink truncate">
                  {currentThread.name}
                </div>
                <div className="text-xs text-conservatory-600 font-medium truncate">
                  Active · {currentThread.sub}
                </div>
              </div>
            </div>
            <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-ivory-100 border border-ivory-200 px-2.5 py-1 text-[11px] font-medium text-ink-muted">
              <Sparkles className="h-3 w-3 text-amberwarm-600" /> Realtime Ready
            </span>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-ivory-50/40">
          {threadMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="text-sm font-semibold text-ink">No messages yet</div>
              <p className="mt-1 text-xs text-ink-muted">
                Send a note about practice progress, song selection, or timing.
              </p>
            </div>
          ) : (
            threadMessages.map((m) => {
              const isMine = m.senderRole === role;
              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                      isMine
                        ? 'bg-ink text-white rounded-br-sm'
                        : 'bg-white text-ink border border-ivory-300/80 rounded-bl-sm'
                    }`}
                  >
                    {!isMine && (
                      <div className="text-[11px] font-bold text-amberwarm-700 mb-0.5">
                        {m.senderName}
                      </div>
                    )}
                    <p>{m.body}</p>
                  </div>
                  <span className="mt-1 px-1 text-[10px] text-ink-subtle tabular-nums">
                    {new Date(m.timestamp).toLocaleTimeString('en-IN', {
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </span>
                </div>
              );
            })
          )}
          <div ref={endRef} />
        </div>

        {/* Quick Reply Chips + Input */}
        <div className="p-3.5 border-t border-ivory-200 bg-white space-y-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(QUICK_REPLIES[role] || QUICK_REPLIES.student).map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(selectedThreadId, chip)}
                className="shrink-0 rounded-full border border-ivory-300 bg-ivory-100 px-3 py-1 text-[11px] font-medium text-ink-muted hover:bg-ivory-200 hover:text-ink transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>
          <form onSubmit={handleSend} className="flex items-center gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Write a message..."
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary px-4 py-2.5" aria-label="Send message">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
