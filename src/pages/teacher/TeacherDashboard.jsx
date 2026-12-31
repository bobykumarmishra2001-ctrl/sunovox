import {
  CheckCircle2,
  ExternalLink,
  MessageSquare,
  Radio,
  Users,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatShortDateTime } from '../../data/seedData';
import Avatar from '../../components/Avatar';

export default function TeacherDashboard() {
  const {
    teachers,
    activeTeacherId,
    students,
    classes,
    batches,
    updateClassStatus,
    setActiveTab,
  } = useApp();

  const teacher = teachers.find((t) => t.id === activeTeacherId) || teachers[0];
  const myStudents = students.filter((s) => s.teacherId === teacher.id);
  const myBatches = batches.filter((b) => b.teacherId === teacher.id);
  const myClasses = classes
    .filter((c) => c.teacherId === teacher.id)
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

  const activeQueue = myClasses.filter((c) => c.status === 'live' || c.status === 'upcoming');
  const completedCount = myClasses.filter((c) => c.status === 'completed').length;

  return (
    <div className="space-y-6">
      {/* Studio Greeting */}
      <section className="card p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <Avatar name={teacher.name} src={teacher.avatar} size="xl" />
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-ink">
              {teacher.name}
            </h2>
            <p className="text-sm text-ink-muted">{teacher.specialty}</p>
            <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="pill bg-ivory-200 text-ink">
                <Users className="h-3.5 w-3.5" /> {myStudents.length} Active Students
              </span>
              <span className="pill bg-conservatory-50 text-conservatory-700">
                {myBatches.length} Group Batches
              </span>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveTab('chat')}
          className="btn-primary self-start md:self-center"
        >
          <MessageSquare className="h-4 w-4" />
          Open Student Chat
        </button>
      </section>

      {/* Metrics */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Upcoming Sessions
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-ink tabular-nums">
            {activeQueue.length}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-conservatory-600">
            Completed Logged
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-conservatory-700 tabular-nums">
            {completedCount}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            Assigned Students
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-ink tabular-nums">
            {myStudents.length}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-amberwarm-600">
            Group Batches
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-amberwarm-700 tabular-nums">
            {myBatches.length}
          </div>
        </div>
      </section>

      {/* Live & Upcoming Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 card overflow-hidden">
          <div className="px-6 py-4 border-b border-ivory-200">
            <h3 className="font-display text-base font-bold text-ink">
              Live Teaching Queue
            </h3>
            <p className="text-xs text-ink-muted mt-0.5">
              Clicking &ldquo;Mark Completed&rdquo; automatically increments the student&apos;s
              Completed / Remaining counter.
            </p>
          </div>
          <div className="divide-y divide-ivory-200">
            {activeQueue.length === 0 ? (
              <div className="p-8 text-center text-sm text-ink-muted">
                All caught up! No pending classes in queue.
              </div>
            ) : (
              activeQueue.map((cls) => {
                const targetName =
                  cls.type === 'group'
                    ? batches.find((b) => b.id === cls.batchId)?.name || 'Group Batch'
                    : students.find((s) => s.id === cls.studentId)?.name || 'Student';
                const isLive = cls.status === 'live';

                return (
                  <div
                    key={cls.id}
                    className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      isLive ? 'bg-conservatory-50/50' : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-[15px] font-bold text-ink">
                          {cls.title}
                        </span>
                        {isLive && (
                          <span className="pill bg-conservatory-600 text-white text-[10px]">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            LIVE
                          </span>
                        )}
                      </div>
                      <div className="mt-1 text-xs text-ink-muted tabular-nums">
                        {targetName} · {formatShortDateTime(cls.scheduledAt)} · {cls.durationMins} mins
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        href={cls.meetLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary py-2 px-3 text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Meet
                      </a>
                      {!isLive && (
                        <button
                          type="button"
                          onClick={() => updateClassStatus(cls.id, 'live')}
                          className="btn-amber py-2 px-3 text-xs"
                        >
                          <Radio className="h-3.5 w-3.5" />
                          Go Live
                        </button>
                      )}
                      <button
                        type="button"
                        id={`mark-complete-${cls.id}`}
                        onClick={() => updateClassStatus(cls.id, 'completed')}
                        className="btn-live py-2 px-3 text-xs"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Completed
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Assigned Student Progress */}
        <aside className="card p-5">
          <h3 className="font-display text-base font-bold text-ink mb-4">
            My Students&apos; Progress
          </h3>
          <div className="space-y-4">
            {myStudents.map((s) => {
              const pct = Math.round((s.completedClasses / s.totalClasses) * 100);
              return (
                <div key={s.id} className="space-y-1.5">
                  <div className="flex items-center gap-3">
                    <Avatar name={s.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-ink truncate">{s.name}</div>
                      <div className="text-[11px] text-ink-muted truncate">{s.level}</div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-xs font-bold text-ink">
                        {s.completedClasses}/{s.totalClasses}
                      </div>
                      <div className="text-[10px] text-amberwarm-700 font-semibold">
                        {s.totalClasses - s.completedClasses} left
                      </div>
                    </div>
                  </div>
                  <div className="h-1.5 rounded-full bg-ivory-200 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-conservatory-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-ivory-200">
            <button
              type="button"
              onClick={() => setActiveTab('schedule')}
              className="btn-secondary w-full py-2 text-xs"
            >
              <Video className="h-3.5 w-3.5" /> View Full Schedule
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
