import { CalendarCheck, CheckCircle2, Receipt, ShieldCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { daysUntil, formatDate, formatINR } from '../../data/seedData';

export default function StudentPayments() {
  const { students, activeStudentId, payments, showToast } = useApp();
  const student = students.find((s) => s.id === activeStudentId) ||
    students[0] || { id: '', planName: 'No active plan', feeAmount: 0, nextPaymentDate: null };
  const myPayments = payments.filter((p) => p.studentId === student.id);
  const dueIn = daysUntil(student.nextPaymentDate);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="card p-6">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
            <CalendarCheck className="h-4 w-4 text-amberwarm-600" />
            Next Payment Date
          </div>
          <div className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-ink">
            {formatDate(student.nextPaymentDate)}
          </div>
          <p className="mt-1 text-sm text-ink-muted">
            Plan: <strong className="text-ink">{student.planName}</strong> ·{' '}
            <strong className="text-ink tabular-nums">{formatINR(student.feeAmount)}</strong>
          </p>
          <div className="mt-4">
            <span
              className={`pill ${
                dueIn !== null && dueIn <= 5
                  ? 'bg-rose-50 text-rose-700 border border-rose-100'
                  : 'bg-conservatory-50 text-conservatory-700 border border-conservatory-100'
              }`}
            >
              {dueIn !== null
                ? dueIn < 0
                  ? `Renewal overdue by ${Math.abs(dueIn)} days`
                  : `Due in ${dueIn} days`
                : 'Active'}
            </span>
          </div>
        </div>

        <div className="card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              <ShieldCheck className="h-4 w-4 text-conservatory-600" />
              How Fees Work (Zero Gateway Charge)
            </div>
            <p className="mt-2 text-sm text-ink-muted leading-relaxed">
              Pay directly via UPI or Bank Transfer to SUNOVOX Music Academy. Your admin
              records the manual payment and immediately extends your next renewal date by
              30 days.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText('sunovoxacademy@upi');
              showToast('Academy UPI ID copied: sunovoxacademy@upi');
            }}
            className="mt-4 btn-secondary self-start text-xs"
          >
            Copy UPI ID (sunovoxacademy@upi)
          </button>
        </div>
      </div>

      {/* Payment Ledger */}
      <div className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-ivory-200 flex items-center gap-2">
          <Receipt className="h-4 w-4 text-ink-muted" />
          <h3 className="font-display text-base font-bold text-ink">Payment History</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory-50 text-xs uppercase tracking-wider text-ink-subtle">
              <tr>
                <th className="px-6 py-3 font-semibold">Date</th>
                <th className="px-6 py-3 font-semibold">Plan Cycle</th>
                <th className="px-6 py-3 font-semibold">Method</th>
                <th className="px-6 py-3 font-semibold">Reference</th>
                <th className="px-6 py-3 font-semibold text-right">Amount</th>
                <th className="px-6 py-3 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {myPayments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-ink-muted">
                    No payment entries recorded yet.
                  </td>
                </tr>
              ) : (
                myPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-ivory-50/60">
                    <td className="px-6 py-3.5 tabular-nums text-ink-muted">{formatDate(p.paidOn)}</td>
                    <td className="px-6 py-3.5 font-medium text-ink">{p.planCycle}</td>
                    <td className="px-6 py-3.5 text-ink-muted">{p.method}</td>
                    <td className="px-6 py-3.5 font-mono text-xs text-ink-subtle">{p.referenceNo}</td>
                    <td className="px-6 py-3.5 text-right font-semibold tabular-nums text-ink">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-6 py-3.5">
                      <span
                        className={`pill ${
                          p.status === 'paid'
                            ? 'bg-conservatory-50 text-conservatory-700'
                            : 'bg-amberwarm-50 text-amberwarm-700'
                        }`}
                      >
                        {p.status === 'paid' && <CheckCircle2 className="h-3 w-3" />}
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
