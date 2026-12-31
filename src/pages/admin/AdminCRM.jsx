import { Plus, Search } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatDate, formatINR } from '../../data/seedData';
import Avatar from '../../components/Avatar';
import Modal from '../../components/Modal';

export default function AdminCRM() {
  const { students, teachers, addStudent } = useApp();
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    course: 'Hindustani Vocals & Bollywood',
    level: 'Beginner',
    teacherId: 't1',
    planName: 'Pro Mastery (36 Classes)',
    totalClasses: 36,
    feeAmount: 8500,
    city: 'Mumbai',
  });

  const filtered = students.filter((s) => {
    const q = query.trim().toLowerCase();
    const matchText =
      !q ||
      s.name.toLowerCase().includes(q) ||
      s.course.toLowerCase().includes(q) ||
      s.phone.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchText && matchStatus;
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim()) return;
    addStudent(form);
    setModalOpen(false);
    setForm({
      name: '',
      phone: '',
      email: '',
      course: 'Hindustani Vocals & Bollywood',
      level: 'Beginner',
      teacherId: 't1',
      planName: 'Pro Mastery (36 Classes)',
      totalClasses: 36,
      feeAmount: 8500,
      city: 'Mumbai',
    });
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[220px] max-w-sm">
            <Search className="h-4 w-4 text-ink-subtle absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student, course, phone..."
              className="input-field pl-9"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-field w-auto"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="renewal_due">Renewal Due</option>
          </select>
        </div>
        <button
          type="button"
          id="add-student-btn"
          onClick={() => setModalOpen(true)}
          className="btn-primary shrink-0"
        >
          <Plus className="h-4 w-4" />
          Add Student
        </button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-ivory-50 text-xs uppercase tracking-wider text-ink-subtle border-b border-ivory-200">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Student</th>
                <th className="px-5 py-3.5 font-semibold">Course &amp; Mentor</th>
                <th className="px-5 py-3.5 font-semibold">Class Quota</th>
                <th className="px-5 py-3.5 font-semibold">Next Fee</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200">
              {filtered.map((s) => {
                const mentor = teachers.find((t) => t.id === s.teacherId) || teachers[0];
                const remaining = Math.max(0, s.totalClasses - s.completedClasses);
                const pct = Math.round((s.completedClasses / s.totalClasses) * 100);
                return (
                  <tr key={s.id} className="hover:bg-ivory-50/70 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} size="md" />
                        <div>
                          <div className="font-semibold text-ink">{s.name}</div>
                          <div className="text-xs text-ink-muted tabular-nums">{s.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <div className="font-medium text-ink">{s.course}</div>
                      <div className="text-xs text-ink-muted">{mentor.name} · {s.level}</div>
                    </td>
                    <td className="px-5 py-4 min-w-[170px]">
                      <div className="flex items-center justify-between text-xs mb-1 tabular-nums">
                        <span className="font-semibold text-ink">
                          {s.completedClasses}/{s.totalClasses} done
                        </span>
                        <span className="font-semibold text-amberwarm-700">{remaining} left</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-ivory-200 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-conservatory-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td className="px-5 py-4 tabular-nums">
                      <div className="font-semibold text-ink">{formatINR(s.feeAmount)}</div>
                      <div className="text-xs text-ink-muted">{formatDate(s.nextPaymentDate)}</div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`pill ${
                          s.status === 'renewal_due'
                            ? 'bg-amberwarm-100 text-amberwarm-700'
                            : 'bg-conservatory-50 text-conservatory-700'
                        }`}
                      >
                        {s.status === 'renewal_due' ? 'Renewal Due' : 'Active'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Student Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add New Student"
        subtitle="Enroll a student and assign their mentor and class package."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label-text">Full Name *</label>
              <input
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Student name"
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Phone / WhatsApp *</label>
              <input
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98xxx xxxxx"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="label-text">Course</label>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="input-field"
              >
                <option>Hindustani Vocals & Bollywood</option>
                <option>Piano & Music Theory</option>
                <option>Acoustic Guitar</option>
              </select>
            </div>
            <div>
              <label className="label-text">Assign Teacher</label>
              <select
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                className="input-field"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="label-text">Total Classes</label>
              <select
                value={form.totalClasses}
                onChange={(e) => {
                  const count = Number(e.target.value);
                  setForm({
                    ...form,
                    totalClasses: count,
                    planName:
                      count === 36
                        ? 'Pro Mastery (36 Classes)'
                        : count === 24
                        ? 'Foundation (24 Classes)'
                        : 'Starter (12 Classes)',
                  });
                }}
                className="input-field"
              >
                <option value={12}>12 Classes</option>
                <option value={24}>24 Classes</option>
                <option value={36}>36 Classes</option>
              </select>
            </div>
            <div>
              <label className="label-text">Fee (₹)</label>
              <input
                type="number"
                value={form.feeAmount}
                onChange={(e) => setForm({ ...form, feeAmount: Number(e.target.value) })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Level</label>
              <select
                value={form.level}
                onChange={(e) => setForm({ ...form, level: e.target.value })}
                className="input-field"
              >
                <option>Beginner</option>
                <option>Intermediate</option>
                <option>Advanced</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Save to CRM
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
