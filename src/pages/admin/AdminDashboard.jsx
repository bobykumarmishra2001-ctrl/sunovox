import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  CalendarDays,
  CreditCard,
  RefreshCw,
  Sparkles,
  Users,
  Video,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  REVENUE_CHART_DATA,
  daysUntil,
  formatDate,
  formatINR,
  formatShortDateTime,
} from '../../data/seedData';
import Avatar from '../../components/Avatar';

export default function AdminDashboard() {
  const { students, teachers, classes, payments, demoRequests, setActiveTab } = useApp();

  const totalCollected = payments
    .filter((p) => p.status === 'paid')
    .reduce((acc, p) => acc + p.amount, 0);

  const renewalStudents = students.filter(
    (s) => s.status === 'renewal_due' || (daysUntil(s.nextPaymentDate) ?? 99) <= 7
  );
  const newDemos = demoRequests.filter((d) => d.status === 'new').length;
  const upcomingClasses = classes
    .filter((c) => c.status === 'live' || c.status === 'upcoming')
    .sort((a, b) => new Date(a.scheduledAt) - new Date(b.scheduledAt))
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* KPI Row */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActiveTab('crm')}
          className="card-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Active Students
            </span>
            <Users className="h-4 w-4 text-ink-subtle" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-ink tabular-nums">
            {students.length}
          </div>
          <div className="mt-1 text-xs font-medium text-conservatory-600">
            Across {teachers.length} mentors
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('payments')}
          className="card-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              Fees Collected
            </span>
            <CreditCard className="h-4 w-4 text-conservatory-600" />
          </div>
          <div className="mt-2 font-display text-2xl sm:text-3xl font-extrabold text-ink tabular-nums">
            {formatINR(totalCollected)}
          </div>
          <div className="mt-1 text-xs font-medium text-ink-muted">
            Manual UPI / Bank / Cash
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('renewals')}
          className="card-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-amberwarm-600">
              Renewals Due
            </span>
            <RefreshCw className="h-4 w-4 text-amberwarm-600" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-amberwarm-700 tabular-nums">
            {renewalStudents.length}
          </div>
          <div className="mt-1 text-xs font-medium text-ink-muted">
            Due within next 7 days
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('demos')}
          className="card-hover p-5 text-left"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
              New Free Demos
            </span>
            <Sparkles className="h-4 w-4 text-amberwarm-600" />
          </div>
          <div className="mt-2 font-display text-3xl font-extrabold text-ink tabular-nums">
            {newDemos}
          </div>
          <div className="mt-1 text-xs font-medium text-ink-muted">
            Ready to schedule
          </div>
        </button>
      </section>

      {/* Revenue Chart + Urgent Renewals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">
                Monthly Fee Revenue Trend
              </h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Steady coaching academy growth (Jul – Dec 2026)
              </p>
            </div>
            <span className="pill bg-conservatory-50 text-conservatory-700">
              +18% MoM
            </span>
          </div>
          <div className="h-[260px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_CHART_DATA} margin={{ top: 8, right: 12, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="svxRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#D97706" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#D97706" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFEAE0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#596379' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: '#8B93A7' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                />
                <Tooltip
                  formatter={(v) => [formatINR(v), 'Revenue']}
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #E7E1D4',
                    boxShadow: '0 8px 24px rgba(20,27,45,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B85D0A"
                  strokeWidth={2.5}
                  fill="url(#svxRev)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        <aside className="card p-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-base font-bold text-ink">
              Upcoming Renewals
            </h3>
            <button
              type="button"
              onClick={() => setActiveTab('renewals')}
              className="text-xs font-semibold text-amberwarm-700 hover:underline inline-flex items-center gap-0.5"
            >
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {renewalStudents.length === 0 ? (
              <div className="text-sm text-ink-muted py-6 text-center">
                All students are up to date!
              </div>
            ) : (
              renewalStudents.map((s) => {
                const d = daysUntil(s.nextPaymentDate);
                return (
                  <div
                    key={s.id}
                    className="flex items-center gap-3 rounded-xl bg-ivory-50 border border-ivory-200 p-3"
                  >
                    <Avatar name={s.name} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-ink truncate">{s.name}</div>
                      <div className="text-[11px] text-ink-muted tabular-nums">
                        {formatINR(s.feeAmount)} · {formatDate(s.nextPaymentDate)}
                      </div>
                    </div>
                    <span
                      className={`pill text-[10px] py-0.5 shrink-0 ${
                        d !== null && d < 0
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-amberwarm-100 text-amberwarm-700'
                      }`}
                    >
                      {d !== null && d < 0 ? `${Math.abs(d)}d late` : `in ${d}d`}
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </aside>
      </div>

      {/* Upcoming Schedule Preview */}
      <section className="card overflow-hidden">
        <div className="px-6 py-4 border-b border-ivory-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-ink-muted" />
            <h3 className="font-display text-base font-bold text-ink">
              Next Scheduled Live Classes
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('schedule')}
            className="btn-secondary py-1.5 px-3 text-xs"
          >
            Manage Schedule
          </button>
        </div>
        <div className="divide-y divide-ivory-200">
          {upcomingClasses.map((cls) => {
            const mentor = teachers.find((t) => t.id === cls.teacherId) || teachers[0];
            return (
              <div key={cls.id} className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-ink">{cls.title}</span>
                    {cls.status === 'live' && (
                      <span className="pill bg-conservatory-600 text-white text-[10px] py-0.5">
                        LIVE
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-ink-muted tabular-nums mt-0.5">
                    {formatShortDateTime(cls.scheduledAt)} · {mentor.name} ·{' '}
                    {cls.type === 'group' ? 'Group Batch' : '1-on-1'}
                  </div>
                </div>
                <a
                  href={cls.meetLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-ghost text-xs font-semibold"
                >
                  <Video className="h-3.5 w-3.5 text-conservatory-600" />
                  Meet Link
                </a>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
