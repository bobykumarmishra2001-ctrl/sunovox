import { CheckCircle2, Copy } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { daysUntil, formatDate, formatINR } from '../../data/seedData';
import Avatar from '../../components/Avatar';

export default function AdminRenewals() {
  const { students, teachers, recordPayment, showToast } = useApp();

  const sorted = [...students].sort(
    (a, b) => (daysUntil(a.nextPaymentDate) ?? 999) - (daysUntil(b.nextPaymentDate) ?? 999)
  );

  const copyReminder = (s) => {
    const msg = `Namaste ${s.name}! Gentle reminder from SUNOVOX Music Academy — your next fee renewal of ${formatINR(
      s.feeAmount
    )} for ${s.planName} is due on ${formatDate(
      s.nextPaymentDate
    )}. Pay via UPI: sunovoxacademy@upi and share a screenshot. Keep practicing!`;
    navigator.clipboard?.writeText(msg);
    showToast(`WhatsApp reminder copied for ${s.name}`);
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-ink-muted">
        Track upcoming fee cycles, copy one-click WhatsApp reminders, and mark renewals paid.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sorted.map((s) => {
          const mentor = teachers.find((t) => t.id === s.teacherId) || teachers[0];
          const days = daysUntil(s.nextPaymentDate);
          const urgent = days !== null && days <= 5;
          const remaining = Math.max(0, s.totalClasses - s.completedClasses);

          return (
            <div
              key={s.id}
              className={`card p-5 flex flex-col justify-between gap-4 ${
                urgent ? 'border-amberwarm-200 bg-amberwarm-50/30' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar name={s.name} size="lg" />
                  <div className="min-w-0">
                    <div className="font-display text-base font-bold text-ink truncate">
                      {s.name}
                    </div>
                    <div className="text-xs text-ink-muted truncate">
                      {s.course} · {mentor.name}
                    </div>
                    <div className="mt-1 text-xs font-medium text-ink-subtle tabular-nums">
                      {s.completedClasses}/{s.totalClasses} done ({remaining} remaining)
                    </div>
                  </div>
                </div>
                <span
                  className={`pill shrink-0 tabular-nums ${
                    days !== null && days < 0
                      ? 'bg-rose-100 text-rose-700'
                      : urgent
                      ? 'bg-amberwarm-100 text-amberwarm-700'
                      : 'bg-conservatory-50 text-conservatory-700'
                  }`}
                >
                  {days !== null
                    ? days < 0
                      ? `${Math.abs(days)}d overdue`
                      : `Due in ${days}d`
                    : 'Active'}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-ivory-200">
                <div>
                  <div className="text-[11px] text-ink-subtle">Renewal Date &amp; Amount</div>
                  <div className="font-display text-sm font-bold text-ink tabular-nums">
                    {formatDate(s.nextPaymentDate)} · {formatINR(s.feeAmount)}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => copyReminder(s)}
                    className="btn-secondary py-2 px-3 text-xs"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Reminder
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      recordPayment({
                        studentId: s.id,
                        amount: s.feeAmount,
                        method: 'UPI',
                        planCycle: `${s.planName} Renewal`,
                      })
                    }
                    className="btn-live py-2 px-3 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Mark Renewed
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
