import { CheckCircle2, Circle, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function StudentPractice() {
  const { practiceTracks, togglePracticeTrack } = useApp();
  const doneCount = practiceTracks.filter((p) => p.done).length;
  const pct = Math.round((doneCount / practiceTracks.length) * 100);

  const modules = Array.from(new Set(practiceTracks.map((t) => t.module)));

  return (
    <div className="space-y-6">
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-ink">
            Guided Riyaz &amp; Practice Roadmap
          </h2>
          <p className="text-sm text-ink-muted mt-0.5">
            Simple daily exercises assigned by your mentor between live Google Meet classes.
          </p>
        </div>
        <div className="min-w-[180px]">
          <div className="flex justify-between text-xs font-semibold mb-1.5">
            <span className="text-ink-muted">Completed</span>
            <span className="text-conservatory-700 tabular-nums">
              {doneCount}/{practiceTracks.length} ({pct}%)
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-ivory-200 overflow-hidden">
            <div
              className="h-full rounded-full bg-conservatory-500 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-5">
        {modules.map((mod) => (
          <div key={mod} className="space-y-2.5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-ink-subtle px-1">
              {mod}
            </h3>
            <div className="card divide-y divide-ivory-200">
              {practiceTracks
                .filter((p) => p.module === mod)
                .map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => togglePracticeTrack(item.id)}
                    className="w-full text-left p-4 sm:p-5 flex items-start gap-3.5 hover:bg-ivory-50 transition-colors"
                  >
                    {item.done ? (
                      <CheckCircle2 className="h-5 w-5 text-conservatory-600 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="h-5 w-5 text-ink-subtle shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <div
                        className={`font-display text-sm sm:text-[15px] font-bold ${
                          item.done ? 'line-through text-ink-subtle' : 'text-ink'
                        }`}
                      >
                        {item.title}
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">{item.notes}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-ivory-100 border border-ivory-200 px-2.5 py-1 text-[11px] font-medium text-ink-muted shrink-0">
                      <Clock className="h-3 w-3" />
                      {item.duration}
                    </span>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
