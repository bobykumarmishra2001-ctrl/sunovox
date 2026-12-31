import { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Music2,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import Logo from './Logo';
import Avatar from './Avatar';

const ROLE_CARDS = [
  {
    id: 'student',
    title: 'Student Portal',
    subtitle: 'My Learning Dashboard, 36-class tracker, Join Live Class & teacher chat',
    icon: GraduationCap,
    tag: 'PW-Style Simple',
    accent: 'bg-conservatory-50 text-conservatory-700 border-conservatory-100',
  },
  {
    id: 'teacher',
    title: 'Teacher Studio',
    subtitle: 'Today’s Google Meet sessions, mark attendance, group batches & student chat',
    icon: Music2,
    tag: 'Pt. Aarav Kulkarni',
    accent: 'bg-amberwarm-50 text-amberwarm-700 border-amberwarm-200/70',
  },
  {
    id: 'admin',
    title: 'Admin Console',
    subtitle: 'Student CRM, schedule classes, manual payments, renewals & free demo leads',
    icon: ShieldCheck,
    tag: 'Full Academy Control',
    accent: 'bg-ivory-200 text-ink border-ivory-300',
  },
];

export default function AuthView() {
  const {
    loginAs,
    addDemoRequest,
    teachers,
    isSupabaseConfigured,
    signInWithEmail,
    signUpWithEmail,
  } = useApp();
  const [mode, setMode] = useState('login'); // 'login' | 'demo'
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'signup'
  const [submitting, setSubmitting] = useState(false);
  const [authForm, setAuthForm] = useState({
    fullName: '',
    email: '',
    password: '',
    selectedRole: 'student',
  });
  const [demoSubmitted, setDemoSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    instrument: 'Hindustani Vocals & Bollywood',
    preferredSlot: 'Evening (6 PM – 8 PM)',
  });

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (authTab === 'signin') {
        await signInWithEmail(authForm.email, authForm.password);
      } else {
        await signUpWithEmail(authForm);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    await addDemoRequest(form);
    setDemoSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-ivory flex flex-col lg:flex-row">
      {/* Left Studio Editorial Panel */}
      <aside className="studio-surface relative lg:w-[46%] p-7 sm:p-10 lg:p-14 text-white flex flex-col justify-between overflow-hidden">
        {/* Subtle decorative soundbar watermark */}
        <svg
          viewBox="0 0 360 120"
          className="pointer-events-none absolute bottom-0 right-0 w-[340px] opacity-[0.07]"
          fill="none"
          aria-hidden="true"
        >
          {Array.from({ length: 24 }).map((_, i) => {
            const h = 18 + Math.round(Math.abs(Math.sin(i * 0.65)) * 84);
            return (
              <rect
                key={i}
                x={i * 15}
                y={120 - h}
                width="7"
                height={h}
                rx="3.5"
                fill="white"
              />
            );
          })}
        </svg>

        <div className="relative z-10 flex items-center justify-between">
          <Logo light />
          <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/85 ring-1 ring-white/15">
            PWA · Mobile Ready
          </span>
        </div>

        <div className="relative z-10 my-10 lg:my-0 max-w-lg">
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-[1.12] tracking-tight text-white">
            Structured music coaching, built for serious learners.
          </h1>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-white/75">
            Run your entire music academy from one calm workspace — live Google Meet
            classrooms, student CRM, class quota tracking, manual fee ledger, renewals,
            and direct teacher chat.
          </p>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-sm">
            {[
              { icon: Video, label: 'Live Google Meet Links' },
              { icon: Calendar, label: '36-Class Progress Tracker' },
              { icon: Users, label: '1:1 & Group Batches' },
              { icon: Sparkles, label: 'Free Demo Lead Pipeline' },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2.5 rounded-xl bg-white/[0.07] px-3.5 py-2.5 ring-1 ring-white/10"
              >
                <Icon className="h-4 w-4 text-amberwarm-200 shrink-0" />
                <span className="text-white/90 font-medium">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Featured Mentor Strip */}
        <div className="relative z-10 flex items-center gap-3.5 pt-6 border-t border-white/12">
          <Avatar name={teachers[0].name} src={teachers[0].avatar} size="lg" className="ring-white/25" />
          <div className="min-w-0">
            <div className="font-display text-sm font-bold text-white truncate">
              {teachers[0].name}
            </div>
            <div className="text-xs text-white/65 truncate">
              Lead Mentor · {teachers[0].specialty}
            </div>
          </div>
          <div className="ml-auto hidden sm:block text-right">
            <div className="font-display text-sm font-bold text-amberwarm-200 tabular-nums">400+</div>
            <div className="text-[11px] text-white/60">Students Trained</div>
          </div>
        </div>
      </aside>

      {/* Right Interactive Panel */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-14">
        <div className="w-full max-w-[480px] animate-view">
          {/* Switch Tabs */}
          <div className="inline-flex rounded-xl bg-ivory-200/90 p-1 mb-7 border border-ivory-300/70">
            <button
              type="button"
              id="tab-role-login"
              onClick={() => {
                setMode('login');
                setDemoSubmitted(false);
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Open Dashboard
            </button>
            <button
              type="button"
              id="tab-free-demo"
              onClick={() => setMode('demo')}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
                mode === 'demo'
                  ? 'bg-white text-ink shadow-sm'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Book Free Demo
            </button>
          </div>

          {mode === 'login' ? (
            isSupabaseConfigured ? (
              <div className="card p-6 sm:p-7 space-y-5">
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-conservatory-50 border border-conservatory-100 px-2.5 py-0.5 text-[11px] font-semibold text-conservatory-700 mb-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-conservatory-500" />
                    Supabase Live Connected
                  </div>
                  <h2 className="font-display text-2xl font-bold text-ink">
                    {authTab === 'signin' ? 'Sign in to SUNOVOX' : 'Create your account'}
                  </h2>
                  <p className="mt-1 text-sm text-ink-muted">
                    Use your academy email and password to access your dashboard.
                  </p>
                </div>

                <div className="grid grid-cols-2 rounded-xl bg-ivory-100 p-1 border border-ivory-200">
                  <button
                    type="button"
                    onClick={() => setAuthTab('signin')}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                      authTab === 'signin' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthTab('signup')}
                    className={`rounded-lg py-1.5 text-xs font-semibold transition-all ${
                      authTab === 'signup' ? 'bg-white text-ink shadow-sm' : 'text-ink-muted'
                    }`}
                  >
                    Create Account
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} className="space-y-3.5">
                  {authTab === 'signup' && (
                    <>
                      <div>
                        <label className="label-text">Full Name *</label>
                        <input
                          required
                          value={authForm.fullName}
                          onChange={(e) => setAuthForm({ ...authForm, fullName: e.target.value })}
                          placeholder="e.g. Rohan Verma"
                          className="input-field"
                        />
                      </div>
                      <div>
                        <label className="label-text">Role</label>
                        <select
                          value={authForm.selectedRole}
                          onChange={(e) =>
                            setAuthForm({ ...authForm, selectedRole: e.target.value })
                          }
                          className="input-field"
                        >
                          <option value="student">Student</option>
                          <option value="teacher">Teacher</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    </>
                  )}
                  <div>
                    <label className="label-text">Email *</label>
                    <input
                      type="email"
                      required
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder="you@gmail.com"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">Password *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={authForm.password}
                      onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                      placeholder="Minimum 6 characters"
                      className="input-field"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-primary w-full py-3"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {authTab === 'signin' ? 'Sign In' : 'Create Account'}
                  </button>
                </form>
              </div>
            ) : (
            <div>
              <h2 className="font-display text-2xl sm:text-[26px] font-bold text-ink">
                Choose a role to explore
              </h2>
              <p className="mt-1.5 text-sm text-ink-muted">
                All 3 dashboards share live state — mark a class completed as Teacher and
                watch the Student&apos;s remaining classes update instantly.
              </p>

              <div className="mt-6 space-y-3.5">
                {ROLE_CARDS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      id={`enter-${item.id}`}
                      type="button"
                      onClick={() => loginAs(item.id)}
                      className="group w-full text-left card p-4 sm:p-5 flex items-start gap-4 transition-all duration-150 hover:border-ink/35 hover:shadow-card active:scale-[0.99]"
                    >
                      <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${item.accent}`}>
                        <Icon className="h-5 w-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display text-base font-bold text-ink">
                            {item.title}
                          </span>
                          <span className="text-[11px] font-semibold text-ink-muted bg-ivory-200 px-2 py-0.5 rounded-full whitespace-nowrap">
                            {item.tag}
                          </span>
                        </div>
                        <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-ink-muted">
                          {item.subtitle}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-ink-subtle group-hover:text-ink group-hover:translate-x-0.5 transition-all mt-1 shrink-0" />
                    </button>
                  );
                })}
              </div>

              <p className="mt-6 text-xs text-ink-subtle">
                Running in local Demo Mode with persistence. Add your Supabase URL &amp; Anon
                Key to <code className="rounded bg-ivory-200 px-1.5 py-0.5 text-ink-muted">.env</code>{' '}
                (or GitHub Secrets) to enable real Supabase Auth &amp; Realtime.
              </p>
            </div>
            )
          ) : demoSubmitted ? (
            <div className="card p-7 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-conservatory-100 text-conservatory-700">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-display text-xl font-bold text-ink">
                Free Demo Requested!
              </h2>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                Thanks, <strong className="text-ink">{form.name}</strong>. Your request for{' '}
                <strong className="text-ink">{form.instrument}</strong> ({form.preferredSlot})
                is now visible inside the Admin &ldquo;Free Demos&rdquo; pipeline.
              </p>
              <div className="mt-6 flex flex-col sm:flex-row gap-2.5 justify-center">
                <button
                  type="button"
                  onClick={() => loginAs('admin')}
                  className="btn-primary"
                >
                  View in Admin Console
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDemoSubmitted(false);
                    setForm({
                      name: '',
                      phone: '',
                      email: '',
                      instrument: 'Hindustani Vocals & Bollywood',
                      preferredSlot: 'Evening (6 PM – 8 PM)',
                    });
                  }}
                  className="btn-secondary"
                >
                  Book Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleDemoSubmit} className="card p-6 sm:p-7 space-y-4">
              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  Book a Free 30-Min Demo Class
                </h2>
                <p className="mt-1 text-sm text-ink-muted">
                  Try a live Google Meet session with a SUNOVOX mentor — zero commitment.
                </p>
              </div>

              <div>
                <label className="label-text" htmlFor="demo-name">Student Name *</label>
                <input
                  id="demo-name"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Aarav Singh"
                  className="input-field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="label-text" htmlFor="demo-phone">WhatsApp Number *</label>
                  <input
                    id="demo-phone"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+91 98xxx xxxxx"
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="label-text" htmlFor="demo-email">Email</label>
                  <input
                    id="demo-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@gmail.com"
                    className="input-field"
                  />
                </div>
              </div>

              <div>
                <label className="label-text" htmlFor="demo-instrument">Course / Instrument</label>
                <select
                  id="demo-instrument"
                  value={form.instrument}
                  onChange={(e) => setForm({ ...form, instrument: e.target.value })}
                  className="input-field"
                >
                  <option>Hindustani Vocals & Bollywood</option>
                  <option>Acoustic & Electric Guitar</option>
                  <option>Piano & Music Theory</option>
                  <option>Light Classical & Bhajan</option>
                </select>
              </div>

              <div>
                <label className="label-text" htmlFor="demo-slot">Preferred Time Slot</label>
                <select
                  id="demo-slot"
                  value={form.preferredSlot}
                  onChange={(e) => setForm({ ...form, preferredSlot: e.target.value })}
                  className="input-field"
                >
                  <option>Morning (8 AM – 11 AM)</option>
                  <option>Afternoon (4 PM – 6 PM)</option>
                  <option>Evening (6 PM – 8 PM)</option>
                  <option>Weekend Morning</option>
                </select>
              </div>

              <button type="submit" id="submit-demo-btn" className="btn-amber w-full py-3">
                Confirm Free Demo Request
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}
