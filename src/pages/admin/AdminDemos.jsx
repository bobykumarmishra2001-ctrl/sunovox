import { CheckCircle2, Phone, Sparkles, UserPlus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatDate } from '../../data/seedData';

export default function AdminDemos() {
  const { demoRequests, teachers, updateDemoStatus, convertDemoToStudent } = useApp();

  return (
    <div className="space-y-5">
      <div className="card p-5 bg-amberwarm-50/60 border-amberwarm-200/70 flex items-center gap-3.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amberwarm-100 text-amberwarm-700">
          <Sparkles className="h-5 w-5" />
        </div>
        <div>
          <h2 className="font-display text-sm font-bold text-ink">Free Demo Conversion Pipeline</h2>
          <p className="text-xs text-ink-muted">
            Leads submitted from the public &ldquo;Book Free Demo&rdquo; tab land here. Assign a
            mentor or convert them directly into the Student CRM with one click.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {demoRequests.map((d) => {
          const isConverted = d.status === 'converted';
          return (
            <div key={d.id} className="card p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-bold text-ink">{d.name}</h3>
                    <div className="text-xs font-semibold text-amberwarm-700 mt-0.5">
                      {d.instrument}
                    </div>
                  </div>
                  <span
                    className={`pill text-[10px] capitalize ${
                      isConverted
                        ? 'bg-conservatory-50 text-conservatory-700'
                        : d.status === 'scheduled'
                        ? 'bg-sky-50 text-sky-700'
                        : 'bg-amberwarm-100 text-amberwarm-700'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-ink-muted">
                  <div className="flex items-center gap-2 tabular-nums">
                    <Phone className="h-3.5 w-3.5 text-ink-subtle" />
                    {d.phone}
                  </div>
                  <div>Preferred: <strong className="text-ink">{d.preferredSlot}</strong></div>
                  <div className="text-ink-subtle">Requested {formatDate(d.createdAt)}</div>
                </div>

                {!isConverted && (
                  <div className="mt-4">
                    <label className="label-text">Assign Mentor</label>
                    <select
                      value={d.assignedTeacherId || ''}
                      onChange={(e) =>
                        updateDemoStatus(d.id, {
                          assignedTeacherId: e.target.value,
                          status: 'scheduled',
                        })
                      }
                      className="input-field py-2 text-xs"
                    >
                      <option value="">Select teacher...</option>
                      {teachers.map((t) => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                      ))}
                    </select>
                  </div>
                )}
              </div>

              {isConverted ? (
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-conservatory-700 pt-2 border-t border-ivory-200">
                  <CheckCircle2 className="h-4 w-4" /> Enrolled in Student CRM
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => convertDemoToStudent(d)}
                  className="btn-primary w-full py-2 text-xs"
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  Convert to Student
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
