import { AppProvider, useApp } from './context/AppContext';
import AuthView from './components/AuthView';
import AppShell from './components/AppShell';
import Toast from './components/Toast';
import ChatPanel from './components/ChatPanel';

import StudentDashboard from './pages/student/StudentDashboard';
import StudentSchedule from './pages/student/StudentSchedule';
import StudentPractice from './pages/student/StudentPractice';
import StudentPayments from './pages/student/StudentPayments';

import TeacherDashboard from './pages/teacher/TeacherDashboard';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCRM from './pages/admin/AdminCRM';
import AdminSchedule from './pages/admin/AdminSchedule';
import AdminBatches from './pages/admin/AdminBatches';
import AdminPayments from './pages/admin/AdminPayments';
import AdminRenewals from './pages/admin/AdminRenewals';
import AdminDemos from './pages/admin/AdminDemos';

const PAGE_TITLES = {
  student: {
    dashboard: { title: 'My Learning Dashboard', subtitle: 'Your live classes, progress tracker & mentor updates' },
    schedule: { title: 'Live Classes', subtitle: 'Join upcoming Google Meet sessions or review completed history' },
    practice: { title: 'Practice Plan', subtitle: 'Simple daily riyaz checklist from your teacher' },
    payments: { title: 'Fees & Renewal', subtitle: 'Next payment date, UPI details & past receipts' },
    chat: { title: 'Teacher Chat', subtitle: 'Ask doubts, share practice notes & coordinate timings' },
  },
  teacher: {
    dashboard: { title: 'Teacher Studio', subtitle: 'Launch Google Meet sessions and track student progress' },
    schedule: { title: 'Class Schedule', subtitle: 'Manage 1-on-1 & group classes' },
    batches: { title: 'Group Classes', subtitle: 'Your shared riyaz circles and jam batches' },
    chat: { title: 'Student Chat', subtitle: 'Reply directly to your assigned students' },
  },
  admin: {
    dashboard: { title: 'Academy Overview', subtitle: 'Live metrics, fee revenue & renewal pipeline' },
    crm: { title: 'Student CRM', subtitle: 'Manage enrollments, assigned teachers & class quotas' },
    schedule: { title: 'Schedule & Google Meet', subtitle: 'Coordinate all 1:1 and group classes' },
    batches: { title: 'Group Classes', subtitle: 'Manage academy batches and seat capacity' },
    payments: { title: 'Manual Payments Ledger', subtitle: 'Log UPI, Bank Transfer & Cash receipts' },
    renewals: { title: 'Renewals Tracker', subtitle: 'Stay ahead of upcoming payment dates' },
    demos: { title: 'Free Demo Leads', subtitle: 'Convert trial inquiries into enrolled students' },
    chat: { title: 'Messages', subtitle: 'Support student & teacher conversations' },
  },
};

function RouterContent() {
  const { role, activeTab, authLoading } = useApp();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-ivory flex items-center justify-center">
        <div className="text-sm font-semibold text-ink-muted">Loading SUNOVOX...</div>
      </div>
    );
  }

  if (!role) return <AuthView />;

  const header = PAGE_TITLES[role]?.[activeTab] || PAGE_TITLES[role]?.dashboard || { title: 'SUNOVOX' };

  const renderPage = () => {
    if (activeTab === 'chat') return <ChatPanel />;

    if (role === 'student') {
      switch (activeTab) {
        case 'schedule':
          return <StudentSchedule />;
        case 'practice':
          return <StudentPractice />;
        case 'payments':
          return <StudentPayments />;
        default:
          return <StudentDashboard />;
      }
    }

    if (role === 'teacher') {
      switch (activeTab) {
        case 'schedule':
          return <AdminSchedule />;
        case 'batches':
          return <AdminBatches />;
        default:
          return <TeacherDashboard />;
      }
    }

    // admin
    switch (activeTab) {
      case 'crm':
        return <AdminCRM />;
      case 'schedule':
        return <AdminSchedule />;
      case 'batches':
        return <AdminBatches />;
      case 'payments':
        return <AdminPayments />;
      case 'renewals':
        return <AdminRenewals />;
      case 'demos':
        return <AdminDemos />;
      default:
        return <AdminDashboard />;
    }
  };

  return (
    <AppShell title={header.title} subtitle={header.subtitle}>
      {renderPage()}
    </AppShell>
  );
}

export default function App() {
  return (
    <AppProvider>
      <RouterContent />
      <Toast />
    </AppProvider>
  );
}
