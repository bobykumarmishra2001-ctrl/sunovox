import { CheckCircle2, ExternalLink, Plus, Video } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatShortDateTime } from '../../data/seedData';
import Modal from '../../components/Modal';

export default function AdminSchedule() {
  const { classes, students, batches, teachers, addClass, updateClassStatus, role, activeTeacherId } =
    useApp();

  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: '1-on-1',
    studentId: students[0]?.id || 's1',
    batchId: batches[0]?.id || 'b1',
    teacherId: role === 'teacher' ? activeTeacherId : teachers[0]?.id || 't1',
    date: new Date().toISOString().split('T')[0],
    time: '18:30',
    durationMins: 45,
    meetLink: 'https://meet.google.com/new',
    notes: '',
  });

  const visibleClasses = (
    role === 'teacher' ? classes.filter((c) => c.teacherId === activeTeacherId) : classes
  ).sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    addClass({
      ...form,
      scheduledAt: new Date(`${form.date}T${form.time}:00`).toISOString(),
    });
    setModalOpen(false);
    setForm({ ...form, title: '', notes: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">
          Create 1:1 or group sessions powered by direct Google Meet links.
        </p>
        <button type="button" onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          Schedule Class
        </button>
      </div>

      <div className="card divide-y divide-ivory-200 overflow-hidden">
        {visibleClasses.map((cls) => {
          const mentor = teachers.find((t) => t.id === cls.teacherId) || teachers[0];
          const target =
            cls.type === 'group'
              ? batches.find((b) => b.id === cls.batchId)?.name || 'Group Batch'
              : students.find((s) => s.id === cls.studentId)?.name || 'Student';

          return (
            <div
              key={cls.id}
              className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-ivory-50/60"
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                    cls.status === 'live'
                      ? 'bg-conservatory-600 text-white'
                      : cls.status === 'completed'
                      ? 'bg-conservatory-50 text-conservatory-700'
                      : 'bg-ivory-200 text-ink'
                  }`}
                >
                  {cls.status === 'completed' ? (
                    <CheckCircle2 className="h-5 w-5" />
                  ) : (
                    <Video className="h-5 w-5" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-[15px] font-bold text-ink">
                      {cls.title}
                    </span>
                    <span className="pill bg-ivory-200 text-ink-muted text-[10px]">
                      {cls.type === 'group' ? 'Group' : '1-on-1'}
                    </span>
                    {cls.status === 'live' && (
                      <span className="pill bg-conservatory-600 text-white text-[10px]">LIVE</span>
                    )}
                    {cls.status === 'completed' && (
                      <span className="pill bg-conservatory-50 text-conservatory-700 text-[10px]">
                        Completed
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs text-ink-muted tabular-nums">
                    {formatShortDateTime(cls.scheduledAt)} · {cls.durationMins} mins · {target} ·{' '}
                    {mentor.name}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={cls.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary py-2 px-3 text-xs"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Meet
                </a>
                {cls.status !== 'completed' && (
                  <button
                    type="button"
                    onClick={() => updateClassStatus(cls.id, 'completed')}
                    className="btn-live py-2 px-3 text-xs"
                  >
                    Complete
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Live Google Meet Class"
        subtitle="Students and teachers will see this session immediately."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label-text">Class Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Raag Bhupali Bandish Practice"
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            <div>
              <label className="label-text">Format</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="input-field"
              >
                <option value="1-on-1">1-on-1 Personal</option>
                <option value="group">Group Batch</option>
              </select>
            </div>
            <div>
              <label className="label-text">{form.type === 'group' ? 'Batch' : 'Student'}</label>
              {form.type === 'group' ? (
                <select
                  value={form.batchId}
                  onChange={(e) => setForm({ ...form, batchId: e.target.value })}
                  className="input-field"
                >
                  {batches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              ) : (
                <select
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  className="input-field"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="label-text">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Time</label>
              <input
                type="time"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="label-text">Mins</label>
              <input
                type="number"
                value={form.durationMins}
                onChange={(e) => setForm({ ...form, durationMins: Number(e.target.value) })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Google Meet Link</label>
            <input
              value={form.meetLink}
              onChange={(e) => setForm({ ...form, meetLink: e.target.value })}
              placeholder="https://meet.google.com/xxx-xxxx-xxx"
              className="input-field"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Schedule Class
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
