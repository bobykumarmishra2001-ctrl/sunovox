import {
  BookOpen,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../context/AppContext';
import Logo from './Logo';
import Avatar from './Avatar';

const NAV_CONFIG = {
  student: [
    { id: 'dashboard', label: 'My Learning', icon: LayoutDashboard },
    { id: 'schedule', label: 'Live Classes', icon: CalendarDays },
    { id: 'practice', label: 'Practice Plan', icon: BookOpen },
    { id: 'payments', label: 'Fees & Renewal', icon: CreditCard },
    { id: 'chat', label: 'Teacher Chat', icon: MessageSquare },
  ],
  teacher: [
    { id: 'dashboard', label: 'Today’s Studio', icon: LayoutDashboard },
    { id: 'schedule', label: 'Class Schedule', icon: CalendarDays },
    { id: 'batches', label: 'Group Classes', icon: UsersRound },
    { id: 'chat', label: 'Student Chat', icon: MessageSquare },
  ],
  admin: [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'crm', label: 'Student CRM', icon: Users },
    { id: 'schedule', label: 'Schedule & Meet', icon: CalendarDays },
    { id: 'batches', label: 'Group Classes', icon: UsersRound },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'renewals', label: 'Renewals', icon: RefreshCw },
    { id: 'demos', label: 'Free Demos', icon: Sparkles },
    { id: 'chat', label: 'Messages', icon: MessageSquare },
  ],
};

const ROLE_META = {
  student: { label: 'Student', badge: 'bg-conservatory-50 text-conservatory-700 border-conservatory-100' },
  teacher: { label: 'Teacher', badge: 'bg-amberwarm-50 text-amberwarm-700 border-amberwarm-200' },
  admin: { label: 'Admin', badge: 'bg-ivory-200 text-ink border-ivory-300' },
};

export default function AppShell({ children, title, subtitle, actions }) {
  const {
    role,
    loginAs,
    logout,
    activeTab,
    setActiveTab,
    students,
    activeStudentId,
    teachers,
    activeTeacherId,
    demoRequests,
    resetDemoData,
    isSupabaseConfigured,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = NAV_CONFIG[role] || NAV_CONFIG.student;
  const activeStudent = students.find((s) => s.id === activeStudentId) || students[0];
  const activeTeacher = teachers.find((t) => t.id === activeTeacherId) || teachers[0];

  const userDisplay =
    role === 'student'
      ? {
          name: activeStudent?.name || 'New Student',
          sub: activeStudent?.course || 'Enrollment pending',
          avatar: null,
        }
      : role === 'teacher'
      ? { name: activeTeacher?.name || 'Teacher', sub: 'Lead Vocal Mentor', avatar: activeTeacher?.avatar }
      : { name: 'Academy Admin', sub: 'SUNOVOX HQ', avatar: null };

  const renewalDueCount = students.filter((s) => s.status === 'renewal_due').length;
  const newDemosCount = demoRequests.filter((d) => d.status === 'new').length;

  const getBadgeCount = (tabId) => {
    if (role === 'admin' && tabId === 'renewals' && renewalDueCount > 0) return renewalDueCount;
    if (role === 'admin' && tabId === 'demos' && newDemosCount > 0) return newDemosCount;
    return null;
  };

  const handleNav = (id) => {
    setActiveTab(id);
    setMobileMenuOpen(false);
  };

  const mobileTabs = navItems.slice(0, 5);

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-[260px] lg:flex-col lg:fixed lg:inset-y-0 bg-white border-r border-ivory-300/90 z-30">
        <div className="px-6 py-5 border-b border-ivory-200 flex items-center justify-between">
          <Logo />
        </div>

        {/* Role Switcher Pill */}
        <div className="px-4 pt-4">
          <div className="rounded-xl bg-ivory-100 p-1 grid grid-cols-3 gap-1 border border-ivory-200">
            {['student', 'teacher', 'admin'].map((r) => (
              <button
                key={r}
                type="button"
                id={`switch-role-${r}`}
                onClick={() => loginAs(r)}
                className={`rounded-lg py-1.5 text-[11px] font-bold capitalize transition-all ${
                  role === r
                    ? 'bg-ink text-white shadow-sm'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const count = getBadgeCount(item.id);
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-${item.id}`}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-ink text-white shadow-sm font-semibold'
                    : 'text-ink-muted hover:bg-ivory-200/75 hover:text-ink'
                }`}
              >
                <Icon className={`h-[18px] w-[18px] shrink-0 ${active ? 'text-amberwarm-200' : ''}`} />
                <span className="truncate">{item.label}</span>
                {count && (
                  <span
                    className={`ml-auto rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      active ? 'bg-white/20 text-white' : 'bg-amberwarm-100 text-amberwarm-700'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Bottom User Card */}
        <div className="p-4 border-t border-ivory-200 space-y-3">
          <div className="flex items-center gap-3 rounded-xl bg-ivory-100 p-2.5 border border-ivory-200/80">
            <Avatar name={userDisplay.name} src={userDisplay.avatar} size="md" />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-ink truncate">{userDisplay.name}</div>
              <div className="text-[11px] text-ink-muted truncate">{userDisplay.sub}</div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-subtle hover:text-ink transition-colors"
              title="Reset sample data"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Data
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted hover:text-rose-600 transition-colors"
            >
              <LogOut className="h-3.5 w-3.5" />
              Exit
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-72 bg-white shadow-lift flex flex-col animate-view">
            <div className="px-5 py-4 border-b border-ivory-200 flex items-center justify-between">
              <Logo />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-ink-muted hover:bg-ivory-200"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-4 pt-4">
              <div className="rounded-xl bg-ivory-100 p-1 grid grid-cols-3 gap-1 border border-ivory-200">
                {['student', 'teacher', 'admin'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      loginAs(r);
                      setMobileMenuOpen(false);
                    }}
                    className={`rounded-lg py-1.5 text-[11px] font-bold capitalize ${
                      role === r ? 'bg-ink text-white' : 'text-ink-muted'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                const count = getBadgeCount(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active ? 'bg-ink text-white font-semibold' : 'text-ink-muted hover:bg-ivory-200'
                    }`}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    <span>{item.label}</span>
                    {count && (
                      <span className="ml-auto rounded-full bg-amberwarm-100 px-2 py-0.5 text-[11px] font-bold text-amberwarm-700">
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="p-4 border-t border-ivory-200 flex items-center justify-between">
              <button onClick={resetDemoData} className="text-xs font-medium text-ink-muted flex items-center gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset Data
              </button>
              <button onClick={logout} className="text-xs font-semibold text-rose-600 flex items-center gap-1.5">
                <LogOut className="h-3.5 w-3.5" /> Sign Out
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-[260px] flex flex-col min-w-0">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-20 bg-ivory/90 backdrop-blur-md border-b border-ivory-300/70">
          <div className="px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="lg:hidden rounded-xl p-2 bg-white border border-ivory-300 text-ink"
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="font-display text-lg sm:text-xl font-bold text-ink truncate">
                  {title}
                </h1>
                {subtitle && (
                  <p className="hidden sm:block text-xs text-ink-muted truncate">{subtitle}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              {actions}
              <span
                className={`hidden sm:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                  ROLE_META[role]?.badge
                }`}
              >
                {ROLE_META[role]?.label}
              </span>
              <span
                className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-white border border-ivory-300 px-2.5 py-1 text-[11px] font-medium text-ink-muted"
                title={isSupabaseConfigured ? 'Connected to Supabase' : 'Local Demo Mode (add .env for Supabase)'}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${isSupabaseConfigured ? 'bg-conservatory-500' : 'bg-amberwarm-500'}`} />
                {isSupabaseConfigured ? 'Supabase Live' : 'Demo Mode'}
              </span>
            </div>
          </div>
        </header>

        {/* Page Container */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-[1360px] w-full mx-auto animate-view">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav (PWA App Feel) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-ivory-300 px-2 pt-1.5 pb-safe">
        <div className="grid grid-cols-5 gap-1">
          {mobileTabs.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 py-1.5 rounded-xl transition-colors ${
                  active ? 'text-ink font-semibold bg-ivory-200/60' : 'text-ink-subtle'
                }`}
              >
                <Icon className={`h-[19px] w-[19px] ${active ? 'text-amberwarm-600' : ''}`} />
                <span className="text-[10px] truncate max-w-full px-1">
                  {item.label.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
