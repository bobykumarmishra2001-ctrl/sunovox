import { CheckCircle2, ExternalLink, UsersRound, Video } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatShortDateTime } from '../../data/seedData';

export default function StudentSchedule() {
  const { students, activeStudentId, teachers, classes, batches } = useApp();
  const [filter, setFilter] = useState('upcoming');

  const student = students.find((s) => s.id === activeStudentId) || students[0] || { id: '' };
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

  const visible = myClasses.filter((c) =>
    filter === 'upcoming'
      ? c.status === 'live' || c.status === 'upcoming'
      : c.status === 'completed'
  );

  return (
    <div className="space-y-5">
      <div className="inline-flex rounded-xl bg-white border border-ivory-300 p-1">
        {[
          { id: 'upcoming', label: 'Upcoming & Live' },
          { id: 'completed', label: 'Completed History' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all ${
              filter === tab.id ? 'bg-ink text-white shadow-sm' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {visible.length === 0 ? (
          <div className="card p-10 text-center text-sm text-ink-muted">
            No {filter} classes found.
          </div>
        ) : (
          visible.map((cls) => {
            const mentor = teachers.find((t) => t.id === cls.teacherId) || teachers[0];
            const isLive = cls.status === 'live';
            return (
              <div
                key={cls.id}
                className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                      cls.status === 'completed'
                        ? 'bg-conservatory-50 text-conservatory-700'
                        : isLive
                        ? 'bg-conservatory-600 text-white'
                        : 'bg-ivory-200 text-ink'
                    }`}
                  >
                    {cls.status === 'completed' ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : cls.type === 'group' ? (
                      <UsersRound className="h-5 w-5" />
                    ) : (
                      <Video className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display text-base font-bold text-ink">{cls.title}</h3>
                      <span className="pill bg-ivory-200 text-ink-muted text-[10px]">
                        {cls.type === 'group' ? 'Group Class' : '1-on-1 Session'}
                      </span>
                      {isLive && (
                        <span className="pill bg-conservatory-600 text-white text-[10px]">
                          LIVE NOW
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-medium text-ink-muted tabular-nums">
                      {formatShortDateTime(cls.scheduledAt)} · {cls.durationMins} mins ·{' '}
                      {mentor.name}
                    </p>
                    {cls.notes && (
                      <p className="mt-2 text-xs text-ink-subtle bg-ivory-100 rounded-lg px-3 py-1.5 inline-block">
                        {cls.notes}
                      </p>
                    )}
                  </div>
                </div>

                {cls.status !== 'completed' ? (
                  <a
                    href={cls.meetLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`${isLive ? 'btn-live' : 'btn-primary'} shrink-0 text-xs`}
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    {isLive ? 'Join Live Meet' : 'Open Meet Link'}
                  </a>
                ) : (
                  <span className="pill bg-conservatory-50 text-conservatory-700 border border-conservatory-100 self-start sm:self-center">
                    Completed
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
