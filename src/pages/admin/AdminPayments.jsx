import { CheckCircle2, Plus } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatDate, formatINR } from '../../data/seedData';
import Modal from '../../components/Modal';

export default function AdminPayments() {
  const { payments, students, recordPayment, markPendingPaymentPaid } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: students[0]?.id || 's1',
    amount: 8500,
    method: 'UPI',
    referenceNo: '',
    paidOn: new Date().toISOString().split('T')[0],
    planCycle: '36-Class Renewal',
  });

  const paidTotal = payments
    .filter((p) => p.status === 'paid')
    .reduce((sum, p) => sum + p.amount, 0);
  const pendingTotal = payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amount, 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    recordPayment(form);
    setModalOpen(false);
    setForm({ ...form, referenceNo: '' });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-conservatory-600">
            Total Collected
          </div>
          <div className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
            {formatINR(paidTotal)}
          </div>
        </div>
        <div className="card p-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-amberwarm-600">
            Pending Dues
          </div>
          <div className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-amberwarm-700 tabular-nums">
            {formatINR(pendingTotal)}
          </div>
        </div>
        <div className="card p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Manual Entry
            </div>
            <div className="mt-1 text-xs text-ink-muted">
              Zero gateway fees via UPI/Cash
            </div>
          </div>
          <button
            type="button"
            id="record-payment-btn"
            onClick={() => setModalOpen(true)}
            className="btn-primary shrink-0 text-xs"
          >
            <Plus className="h-4 w-4" />
            Add Entry
          </button>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory-50 text-xs uppercase tracking-wider text-ink-subtle border-b border-ivory-200">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Student</th>
                <th className="px-5 py-3.5 font-semibold">Cycle</th>
                <th className="px-5 py-3.5 font-semibold">Method &amp; Ref</th>
                <th className="px-5 py-3.5 font-semibold">Date</th>
                <th className="px-5 py-3.5 font-semibold text-right">Amount</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {payments.map((p) => {
                const student = students.find((s) => s.id === p.studentId);
                return (
                  <tr key={p.id} className="hover:bg-ivory-50/60">
                    <td className="px-5 py-3.5 font-semibold text-ink">
                      {student?.name || 'Student'}
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted">{p.planCycle}</td>
                    <td className="px-5 py-3.5">
                      <div className="text-ink font-medium">{p.method}</div>
                      <div className="font-mono text-[11px] text-ink-subtle">{p.referenceNo}</div>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted tabular-nums">
                      {formatDate(p.paidOn)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-bold tabular-nums text-ink">
                      {formatINR(p.amount)}
                    </td>
                    <td className="px-5 py-3.5">
                      {p.status === 'paid' ? (
                        <span className="pill bg-conservatory-50 text-conservatory-700">
                          <CheckCircle2 className="h-3 w-3" /> Paid
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => markPendingPaymentPaid(p.id, p.method)}
                          className="pill bg-amberwarm-100 text-amberwarm-700 hover:bg-amberwarm-200 transition-colors"
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Record Manual Payment"
        subtitle="Automatically extends the student’s next payment date by 30 days."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Student</label>
            <select
              value={form.studentId}
              onChange={(e) => {
                const st = students.find((s) => s.id === e.target.value);
                setForm({
                  ...form,
                  studentId: e.target.value,
                  amount: st?.feeAmount || form.amount,
                });
              }}
              className="input-field"
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} — {formatINR(s.feeAmount)}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="label-text">Amount (₹)</label>
              <input
                type="number"
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Payment Method</label>
              <select
                value={form.method}
                onChange={(e) => setForm({ ...form, method: e.target.value })}
                className="input-field"
              >
                <option>UPI</option>
                <option>Bank Transfer</option>
                <option>Cash</option>
                <option>Card</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="label-text">UTR / Reference No.</label>
              <input
                value={form.referenceNo}
                onChange={(e) => setForm({ ...form, referenceNo: e.target.value })}
                placeholder="e.g. UPI/601928374"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Date Paid</label>
              <input
                type="date"
                value={form.paidOn}
                onChange={(e) => setForm({ ...form, paidOn: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Plan Cycle Note</label>
            <input
              value={form.planCycle}
              onChange={(e) => setForm({ ...form, planCycle: e.target.value })}
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save Payment Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
