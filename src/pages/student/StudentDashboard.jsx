import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Flame,
  MessageSquare,
  Play,
  UsersRound,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  daysUntil,
  formatDate,
  formatINR,
  formatShortDateTime,
} from '../../data/seedData';
import Avatar from '../../components/Avatar';

function ProgressRing({ percent }) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="rgba(255,255,255,0.14)"
          strokeWidth="9"
        />
        <circle
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke="#F59E0B"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
        <span className="font-display text-2xl font-extrabold tabular-nums">
          {percent}%
        </span>
        <span className="text-[10px] font-medium uppercase tracking-wider text-white/70">
          Done
        </span>
      </div>
    </div>
  );
}

export default function StudentDashboard() {
  const {
    students,
    activeStudentId,
    teachers,
    classes,
    batches,
    practiceTracks,
    setActiveTab,
    showToast,
  } = useApp();

  const student = students.find((s) => s.id === activeStudentId) ||
    students[0] || {
      id: 'pending',
      name: 'New Student',
      course: 'Music Learning',
      level: 'Beginner',
      planName: 'Awaiting Enrollment',
      totalClasses: 0,
      completedClasses: 0,
      teacherId: teachers[0]?.id,
      feeAmount: 0,
      nextPaymentDate: null,
      streakDays: 0,
    };
  const teacher = teachers.find((t) => t.id === student.teacherId) || teachers[0];

  const total = student.totalClasses;
  const completed = student.completedClasses;
  const remaining = Math.max(0, total - completed);
  const progressPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const studentBatchIds = batches
    .filter((b) => b.studentIds.includes(student.id))
    .map((b) => b.id);

  const myClasses = classes
    .filter(
      (c) =>
        c.studentId === student.id ||
        (c.type === 'group' && studentBatchIds.includes(c.batchId))
    )
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

  const nextClass =
    myClasses.find((c) => c.status === 'live') ||
    myClasses.find((c) => c.status === 'upcoming');

  const upcomingList = myClasses
    .filter((c) => c.status === 'live' || c.status === 'upcoming')
    .slice(0, 3);

  const payDays = daysUntil(student.nextPaymentDate);
  const donePractice = practiceTracks.filter((p) => p.done).length;

  const handleJoinClass = (cls) => {
    window.open(cls.meetLink, '_blank', 'noopener,noreferrer');
    showToast('Opening Google Meet live classroom...', 'info');
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner: My Learning Dashboard */}
      <section className="studio-surface rounded-3xl p-6 sm:p-8 text-white shadow-card relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1 text-xs font-semibold text-white/90">
                <Flame className="h-3.5 w-3.5 text-amberwarm-200" />
                {student.streakDays}-day riyaz streak
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white/80">
                {student.planName}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight">
              Namaste, {student.name.split(' ')[0]} 👋
            </h2>
            <p className="text-sm sm:text-[15px] text-white/75 leading-relaxed">
              {student.course} · Level: <strong className="text-white">{student.level}</strong>.
              Everything you need for today&apos;s live session is right here.
            </p>

            {/* Primary CTA Row */}
            {nextClass && (
              <div className="pt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  id="join-live-class-btn"
                  onClick={() => handleJoinClass(nextClass)}
                  className="btn-live bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-xl shadow-md"
                >
                  <Video className="h-4 w-4" />
                  {nextClass.status === 'live' ? 'Join Live Class Now' : 'Join Next Class (Meet)'}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('chat')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/18 px-4 py-3 text-sm font-semibold text-white transition-colors"
                >
                  <MessageSquare className="h-4 w-4" />
                  Message Teacher
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-5 rounded-2xl bg-white/[0.08] p-5 border border-white/10 shrink-0">
            <ProgressRing percent={progressPct} />
            <div className="space-y-2.5 text-sm min-w-[140px]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-white/70">Total</span>
                <span className="font-display font-bold tabular-nums">{total} classes</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-white/70">Completed</span>
                <span className="font-display font-bold text-emerald-300 tabular-nums">
                  {completed} classes
                </span>
              </div>
              <div className="h-px bg-white/12" />
              <div className="flex items-center justify-between gap-4">
                <span className="text-white/70">Remaining</span>
                <span className="font-display font-bold text-amberwarm-200 tabular-nums">
                  {remaining} classes
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core PW-Style Quick Metrics Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Total Classes
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-ink tabular-nums">
            {total}
          </div>
          <div className="mt-1 text-xs text-ink-muted">Enrolled package</div>
        </div>

        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-conservatory-600">
            Completed
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-conservatory-700 tabular-nums">
            {completed}
          </div>
          <div className="mt-1 text-xs text-ink-muted">Attended live sessions</div>
        </div>

        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-amberwarm-600">
            Remaining
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-amberwarm-700 tabular-nums">
            {remaining}
          </div>
          <div className="mt-1 text-xs text-ink-muted">Classes left in cycle</div>
        </div>

        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Next Payment
          </div>
          <div className="mt-2 font-display text-xl sm:text-2xl font-extrabold text-ink tabular-nums">
            {formatDate(student.nextPaymentDate)}
          </div>
          <div
            className={`mt-1 text-xs font-semibold ${
              payDays !== null && payDays <= 5 ? 'text-rose-600' : 'text-ink-muted'
            }`}
          >
            {formatINR(student.feeAmount)} ·{' '}
            {payDays !== null
              ? payDays < 0
                ? `${Math.abs(payDays)}d overdue`
                : `in ${payDays} days`
              : 'Scheduled'}
          </div>
        </div>
      </section>

      {/* Main 2-column Grid: Next Class & Mentor Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Upcoming Live Classes */}
        <section className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <div>
              <h3 className="font-display text-lg font-bold text-ink">
                Upcoming Live Classes
              </h3>
              <p className="text-xs text-ink-muted mt-0.5">
                All sessions launch directly inside Google Meet
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className="btn-ghost text-xs font-semibold"
            >
              Full Schedule <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {upcomingList.length === 0 ? (
              <div className="rounded-2xl bg-ivory-100 p-8 text-center text-sm text-ink-muted">
                No upcoming classes scheduled right now. Message your teacher to book a slot.
              </div>
            ) : (
              upcomingList.map((cls) => {
                const isLive = cls.status === 'live';
                return (
                  <div
                    key={cls.id}
                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      isLive
                        ? 'border-conservatory-500/40 bg-conservatory-50/60'
                        : 'border-ivory-200 bg-ivory-50/60 hover:bg-ivory-100'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                          isLive
                            ? 'bg-conservatory-600 text-white'
                            : 'bg-white border border-ivory-300 text-ink'
                        }`}
                      >
                        {cls.type === 'group' ? (
                          <UsersRound className="h-5 w-5" />
                        ) : (
                          <CalendarClock className="h-5 w-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-display text-sm sm:text-[15px] font-bold text-ink truncate">
                            {cls.title}
                          </span>
                          {isLive && (
                            <span className="pill bg-conservatory-600 text-white py-0.5 text-[10px]">
                              <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                              LIVE NOW
                            </span>
                          )}
                          <span className="pill bg-white border border-ivory-300 text-ink-muted py-0.5 text-[10px]">
                            {cls.type === 'group' ? 'Group Batch' : '1-on-1'}
                          </span>
                        </div>
                        <div className="mt-1 text-xs font-medium text-ink-muted tabular-nums">
                          {formatShortDateTime(cls.scheduledAt)} · {cls.durationMins} mins ·{' '}
                          {teacher.name}
                        </div>
                        {cls.notes && (
                          <p className="mt-1.5 text-xs text-ink-subtle line-clamp-1">
                            Prep: {cls.notes}
                          </p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleJoinClass(cls)}
                      className={`${
                        isLive ? 'btn-live py-2.5 px-4' : 'btn-secondary py-2 px-4'
                      } shrink-0 text-xs sm:text-sm`}
                    >
                      <Play className="h-3.5 w-3.5" />
                      Join Meet
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Right Column: Assigned Teacher + Renewal + Practice */}
        <aside className="space-y-4">
          {/* Teacher Card */}
          <div className="card p-5">
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle mb-3">
              Your Assigned Mentor
            </div>
            <div className="flex items-center gap-3.5">
              <Avatar name={teacher.name} src={teacher.avatar} size="xl" />
              <div className="min-w-0">
                <div className="font-display text-base font-bold text-ink truncate">
                  {teacher.name}
                </div>
                <div className="text-xs text-amberwarm-700 font-semibold mt-0.5">
                  {teacher.specialty}
                </div>
                <div className="text-[11px] text-ink-subtle mt-1">
                  {teacher.experience} · ★ {teacher.rating}
                </div>
              </div>
            </div>
            <p className="mt-3.5 text-xs leading-relaxed text-ink-muted">
              {teacher.bio}
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className="mt-4 btn-primary w-full py-2.5 text-xs"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              Chat with {teacher.name.split(' ')[1] || teacher.name}
            </button>
          </div>

          {/* Daily Practice Summary */}
          <div className="card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                Practice Checklist
              </span>
              <span className="text-xs font-bold text-conservatory-700 tabular-nums">
                {donePractice}/{practiceTracks.length} done
              </span>
            </div>
            <div className="mt-3 h-2 w-full rounded-full bg-ivory-200 overflow-hidden">
              <div
                className="h-full rounded-full bg-conservatory-500 transition-all"
                style={{
                  width: `${Math.round((donePractice / practiceTracks.length) * 100)}%`,
                }}
              />
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('practice')}
              className="mt-3.5 btn-secondary w-full py-2 text-xs"
            >
              <CheckCircle2 className="h-3.5 w-3.5 text-conservatory-600" />
              Open Riyaz Plan
            </button>
          </div>

          {/* Payment Date Shortcut */}
          <div className="card p-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amberwarm-50 text-amberwarm-700">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <div className="text-xs text-ink-muted">Next fee due</div>
                <div className="font-display text-sm font-bold text-ink">
                  {formatDate(student.nextPaymentDate)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setActiveTab('payments')}
              className="btn-ghost text-xs font-semibold"
            >
              Details
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
