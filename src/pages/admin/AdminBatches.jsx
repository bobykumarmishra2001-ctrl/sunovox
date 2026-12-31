import { ExternalLink, Plus, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import Avatar from '../../components/Avatar';
import Modal from '../../components/Modal';

export default function AdminBatches() {
  const { batches, teachers, students, role, activeTeacherId, addBatch } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    course: 'Hindustani Vocals & Bollywood',
    teacherId: 't1',
    scheduleText: 'Tue & Thu · 7:30 PM IST',
    meetLink: 'https://meet.google.com/new',
    maxStudents: 10,
    description: '',
  });

  const visible =
    role === 'teacher' ? batches.filter((b) => b.teacherId === activeTeacherId) : batches;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addBatch(form);
    setModalOpen(false);
    setForm({ ...form, name: '', description: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          Organize shared group classes, riyaz circles, and weekend jam batches.
        </p>
        {role === 'admin' && (
          <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            New Group Batch
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {visible.map((b) => {
          const mentor = teachers.find((t) => t.id === b.teacherId) || teachers[0];
          const members = students.filter((s) => b.studentIds.includes(s.id));
          return (
            <div key={b.id} className="card p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amberwarm-50 text-amberwarm-700 border border-amberwarm-200/70">
                    <UsersRound className="h-5 w-5" />
                  </div>
                  <span className="pill bg-ivory-200 text-ink tabular-nums">
                    {members.length}/{b.maxStudents} seats
                  </span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{b.name}</h3>
                <p className="text-xs font-semibold text-amberwarm-700 mt-0.5">{b.course}</p>
                <p className="mt-2.5 text-xs leading-relaxed text-ink-muted">
                  {b.description || 'Structured weekly group practice session.'}
                </p>

                <div className="mt-4 pt-4 border-t border-ivory-200 space-y-2.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-ink-subtle">Schedule</span>
                    <span className="font-semibold text-ink">{b.scheduleText}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-ink-subtle">Mentor</span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                      <Avatar name={mentor.name} src={mentor.avatar} size="sm" className="h-5 w-5 text-[9px]" />
                      {mentor.name}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2">
                <div className="flex -space-x-2">
                  {members.slice(0, 4).map((m) => (
                    <Avatar key={m.id} name={m.name} size="sm" />
                  ))}
                </div>
                <a
                  href={b.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary py-2 px-3.5 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open Meet
                </a>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Group Class Batch"
        subtitle="Students enrolled in this batch receive automatic Meet access."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Batch Name *</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Morning Classical Riyaz"
              className="input-field"
            />
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="label-text">Course</label>
              <select
                value={form.course}
                onChange={(e) => setForm({ ...form, course: e.target.value })}
                className="input-field"
              >
                <option>Hindustani Vocals & Bollywood</option>
                <option>Acoustic Guitar</option>
                <option>Piano & Music Theory</option>
              </select>
            </div>
            <div>
              <label className="label-text">Teacher</label>
              <select
                value={form.teacherId}
                onChange={(e) => setForm({ ...form, teacherId: e.target.value })}
                className="input-field"
              >
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="label-text">Timing Label</label>
              <input
                value={form.scheduleText}
                onChange={(e) => setForm({ ...form, scheduleText: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Max Seats</label>
              <input
                type="number"
                value={form.maxStudents}
                onChange={(e) => setForm({ ...form, maxStudents: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <input
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Short focus for this group batch"
              className="input-field"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">Create Batch</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
