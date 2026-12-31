import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BATCHES,
  INITIAL_CLASSES,
  INITIAL_DEMO_REQUESTS,
  INITIAL_MESSAGES,
  INITIAL_PAYMENTS,
  INITIAL_PRACTICE_TRACKS,
  INITIAL_STUDENTS,
  TEACHERS,
} from '../data/seedData';
import { isSupabaseConfigured } from '../lib/supabase';

const STORAGE_KEY = 'sunovox_state_v1';

const AppContext = createContext(null);

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export function AppProvider({ children }) {
  const saved = useMemo(() => loadState(), []);

  const [role, setRole] = useState(saved?.role || null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeStudentId, setActiveStudentId] = useState('s1');
  const [activeTeacherId, setActiveTeacherId] = useState('t1');

  const [students, setStudents] = useState(saved?.students || INITIAL_STUDENTS);
  const [batches, setBatches] = useState(saved?.batches || INITIAL_BATCHES);
  const [classes, setClasses] = useState(saved?.classes || INITIAL_CLASSES);
  const [payments, setPayments] = useState(saved?.payments || INITIAL_PAYMENTS);
  const [demoRequests, setDemoRequests] = useState(saved?.demoRequests || INITIAL_DEMO_REQUESTS);
  const [messages, setMessages] = useState(saved?.messages || INITIAL_MESSAGES);
  const [practiceTracks, setPracticeTracks] = useState(saved?.practiceTracks || INITIAL_PRACTICE_TRACKS);

  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          role,
          students,
          batches,
          classes,
          payments,
          demoRequests,
          messages,
          practiceTracks,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [role, students, batches, classes, payments, demoRequests, messages, practiceTracks]);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3200);
  };

  const loginAs = (nextRole) => {
    setRole(nextRole);
    setActiveTab('dashboard');
    showToast(
      `Welcome to SUNOVOX ${
        nextRole === 'admin' ? 'Admin Console' : nextRole === 'teacher' ? 'Teacher Studio' : 'Learning Portal'
      }`
    );
  };

  const logout = () => {
    setRole(null);
    setActiveTab('dashboard');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setStudents(INITIAL_STUDENTS);
    setBatches(INITIAL_BATCHES);
    setClasses(INITIAL_CLASSES);
    setPayments(INITIAL_PAYMENTS);
    setDemoRequests(INITIAL_DEMO_REQUESTS);
    setMessages(INITIAL_MESSAGES);
    setPracticeTracks(INITIAL_PRACTICE_TRACKS);
    showToast('Demo data reset to defaults');
  };

  // --- CRUD Actions ---
  const addStudent = (studentData) => {
    const newStudent = {
      id: `s-${Date.now()}`,
      name: studentData.name,
      email: studentData.email || `${studentData.name.toLowerCase().replace(/\s+/g, '.')}@gmail.com`,
      phone: studentData.phone,
      course: studentData.course || 'Hindustani Vocals & Bollywood',
      level: studentData.level || 'Beginner',
      planName: studentData.planName || 'Pro Mastery (36 Classes)',
      totalClasses: Number(studentData.totalClasses) || 36,
      completedClasses: Number(studentData.completedClasses) || 0,
      teacherId: studentData.teacherId || 't1',
      feeAmount: Number(studentData.feeAmount) || 8500,
      nextPaymentDate: studentData.nextPaymentDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      status: 'active',
      joinedAt: new Date().toISOString().split('T')[0],
      city: studentData.city || 'Mumbai',
      streakDays: 1,
      notes: studentData.notes || '',
    };
    setStudents((prev) => [newStudent, ...prev]);
    showToast(`${newStudent.name} added to Student CRM`);
    return newStudent;
  };

  const updateStudent = (id, patch) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    showToast('Student record updated');
  };

  const addClass = (classData) => {
    const newClass = {
      id: `c-${Date.now()}`,
      title: classData.title,
      type: classData.type || '1-on-1',
      studentId: classData.type === '1-on-1' ? classData.studentId : null,
      batchId: classData.type === 'group' ? classData.batchId : null,
      teacherId: classData.teacherId || 't1',
      scheduledAt: classData.scheduledAt,
      durationMins: Number(classData.durationMins) || 45,
      meetLink: classData.meetLink || `https://meet.google.com/svx-${Math.random().toString(36).slice(2, 7)}`,
      status: classData.status || 'upcoming',
      notes: classData.notes || '',
    };
    setClasses((prev) => [newClass, ...prev]);
    showToast(`Class "${newClass.title}" scheduled`);
    return newClass;
  };

  const updateClassStatus = (classId, status) => {
    const target = classes.find((c) => c.id === classId);
    if (!target) return;
    const wasCompleted = target.status === 'completed';

    setClasses((prev) => prev.map((c) => (c.id === classId ? { ...c, status } : c)));

    // Sync student completedClasses count automatically!
    if (status === 'completed' && !wasCompleted) {
      if (target.type === '1-on-1' && target.studentId) {
        setStudents((prev) =>
          prev.map((s) =>
            s.id === target.studentId
              ? {
                  ...s,
                  completedClasses: Math.min(s.totalClasses, s.completedClasses + 1),
                }
              : s
          )
        );
      } else if (target.type === 'group' && target.batchId) {
        const batch = batches.find((b) => b.id === target.batchId);
        if (batch) {
          setStudents((prev) =>
            prev.map((s) =>
              batch.studentIds.includes(s.id)
                ? {
                    ...s,
                    completedClasses: Math.min(s.totalClasses, s.completedClasses + 1),
                  }
                : s
            )
          );
        }
      }
      showToast('Class marked Completed — student progress updated!');
    } else if (status === 'live') {
      showToast('Class is now LIVE on Google Meet');
    } else {
      showToast(`Class marked as ${status}`);
    }
  };

  const updateClassMeetLink = (classId, meetLink) => {
    setClasses((prev) => prev.map((c) => (c.id === classId ? { ...c, meetLink } : c)));
    showToast('Google Meet link updated');
  };

  const addBatch = (batchData) => {
    const newBatch = {
      id: `b-${Date.now()}`,
      name: batchData.name,
      course: batchData.course,
      teacherId: batchData.teacherId || 't1',
      scheduleText: batchData.scheduleText,
      meetLink: batchData.meetLink || `https://meet.google.com/svx-grp-${Math.random().toString(36).slice(2, 6)}`,
      maxStudents: Number(batchData.maxStudents) || 10,
      studentIds: batchData.studentIds || [],
      description: batchData.description || '',
    };
    setBatches((prev) => [newBatch, ...prev]);
    showToast(`Group batch "${newBatch.name}" created`);
  };

  const recordPayment = (paymentData) => {
    const newPayment = {
      id: `p-${Date.now()}`,
      studentId: paymentData.studentId,
      amount: Number(paymentData.amount),
      method: paymentData.method || 'UPI',
      referenceNo: paymentData.referenceNo || `MANUAL-${Date.now().toString().slice(-5)}`,
      paidOn: paymentData.paidOn || new Date().toISOString().split('T')[0],
      planCycle: paymentData.planCycle || 'Monthly Renewal',
      status: 'paid',
    };
    setPayments((prev) => [newPayment, ...prev]);

    // Auto-extend renewal date by 30 days and clear pending status
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== paymentData.studentId) return s;
        const base = s.nextPaymentDate && new Date(s.nextPaymentDate) > new Date()
          ? new Date(s.nextPaymentDate)
          : new Date();
        base.setDate(base.getDate() + 30);
        return {
          ...s,
          status: 'active',
          nextPaymentDate: base.toISOString().split('T')[0],
        };
      })
    );
    showToast(`Manual payment of ₹${newPayment.amount.toLocaleString('en-IN')} recorded`);
  };

  const markPendingPaymentPaid = (paymentId, method = 'UPI') => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;
    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId
          ? {
              ...p,
              status: 'paid',
              method,
              paidOn: new Date().toISOString().split('T')[0],
              referenceNo: `${method.toUpperCase()}/${Date.now().toString().slice(-6)}`,
            }
          : p
      )
    );
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id !== target.studentId) return s;
        const d = new Date();
        d.setDate(d.getDate() + 30);
        return { ...s, status: 'active', nextPaymentDate: d.toISOString().split('T')[0] };
      })
    );
    showToast('Renewal marked paid & extended by 30 days');
  };

  const addDemoRequest = (demoData) => {
    const newDemo = {
      id: `d-${Date.now()}`,
      name: demoData.name,
      phone: demoData.phone,
      email: demoData.email || '',
      instrument: demoData.instrument,
      preferredSlot: demoData.preferredSlot || 'Evening (6 PM – 8 PM)',
      assignedTeacherId: null,
      status: 'new',
      createdAt: new Date().toISOString().split('T')[0],
    };
    setDemoRequests((prev) => [newDemo, ...prev]);
    showToast('Free Demo class requested! We’ll contact you on WhatsApp.');
    return newDemo;
  };

  const updateDemoStatus = (demoId, patch) => {
    setDemoRequests((prev) => prev.map((d) => (d.id === demoId ? { ...d, ...patch } : d)));
    showToast('Demo lead updated');
  };

  const convertDemoToStudent = (demo) => {
    addStudent({
      name: demo.name,
      email: demo.email,
      phone: demo.phone,
      course: demo.instrument,
      teacherId: demo.assignedTeacherId || 't1',
      planName: 'Starter (12 Classes)',
      totalClasses: 12,
      completedClasses: 0,
      feeAmount: 4200,
    });
    setDemoRequests((prev) => prev.map((d) => (d.id === demo.id ? { ...d, status: 'converted' } : d)));
  };

  const sendMessage = (threadId, body) => {
    if (!body.trim()) return;
    const senderName =
      role === 'student'
        ? students.find((s) => s.id === activeStudentId)?.name || 'Rohan Verma'
        : role === 'teacher'
        ? TEACHERS.find((t) => t.id === activeTeacherId)?.name || 'Pt. Aarav Kulkarni'
        : 'Sunovox Admin';

    const msg = {
      id: `m-${Date.now()}`,
      threadId,
      senderRole: role || 'student',
      senderName,
      body: body.trim(),
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, msg]);
  };

  const togglePracticeTrack = (trackId) => {
    setPracticeTracks((prev) => prev.map((t) => (t.id === trackId ? { ...t, done: !t.done } : t)));
  };

  const value = {
    role,
    loginAs,
    logout,
    activeTab,
    setActiveTab,
    teachers: TEACHERS,
    students,
    activeStudentId,
    setActiveStudentId,
    activeTeacherId,
    setActiveTeacherId,
    batches,
    classes,
    payments,
    demoRequests,
    messages,
    practiceTracks,
    isSupabaseConfigured,
    toast,
    showToast,
    resetDemoData,
    addStudent,
    updateStudent,
    addClass,
    updateClassStatus,
    updateClassMeetLink,
    addBatch,
    recordPayment,
    markPendingPaymentPaid,
    addDemoRequest,
    updateDemoStatus,
    convertDemoToStudent,
    sendMessage,
    togglePracticeTrack,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
