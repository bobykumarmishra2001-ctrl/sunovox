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
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  fetchAllAcademyData,
  mapBatchFromDb,
  mapClassFromDb,
  mapDemoFromDb,
  mapMessageFromDb,
  mapPaymentFromDb,
  mapStudentFromDb,
} from '../lib/supabaseService';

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
  const saved = useMemo(() => (isSupabaseConfigured ? null : loadState()), []);

  const [role, setRole] = useState(saved?.role || null);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeStudentId, setActiveStudentId] = useState('s1');
  const [activeTeacherId, setActiveTeacherId] = useState('t1');

  const [teachers, setTeachers] = useState(TEACHERS);
  const [students, setStudents] = useState(saved?.students || INITIAL_STUDENTS);
  const [batches, setBatches] = useState(saved?.batches || INITIAL_BATCHES);
  const [classes, setClasses] = useState(saved?.classes || INITIAL_CLASSES);
  const [payments, setPayments] = useState(saved?.payments || INITIAL_PAYMENTS);
  const [demoRequests, setDemoRequests] = useState(saved?.demoRequests || INITIAL_DEMO_REQUESTS);
  const [messages, setMessages] = useState(saved?.messages || INITIAL_MESSAGES);
  const [practiceTracks, setPracticeTracks] = useState(saved?.practiceTracks || INITIAL_PRACTICE_TRACKS);

  const [toast, setToast] = useState(null);

  const showToast = (message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3400);
  };

  // Persist locally in Demo Mode
  useEffect(() => {
    if (isSupabaseConfigured) return;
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

  // Sync Supabase Auth session & load database tables
  const loadRemoteData = async (currentSession) => {
    if (!supabase || !currentSession?.user) return;
    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', currentSession.user.id)
        .maybeSingle();

      const resolvedRole = profile?.role || currentSession.user.user_metadata?.role || 'student';
      setRole(resolvedRole);

      const remote = await fetchAllAcademyData();
      if (remote) {
        if (remote.teachers.length > 0) setTeachers(remote.teachers);
        setStudents(remote.students);
        setBatches(remote.batches);
        setClasses(remote.classes);
        setPayments(remote.payments);
        setDemoRequests(remote.demoRequests);
        setMessages(remote.messages);

        if (resolvedRole === 'student') {
          const mine = remote.students.find(
            (s) =>
              s.profileId === currentSession.user.id ||
              s.email.toLowerCase() === currentSession.user.email?.toLowerCase()
          );
          if (mine) setActiveStudentId(mine.id);
        } else if (resolvedRole === 'teacher') {
          setActiveTeacherId(currentSession.user.id);
        }
      }
    } catch (err) {
      showToast(err.message || 'Could not sync data from Supabase', 'info');
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) {
        loadRemoteData(data.session).finally(() => setAuthLoading(false));
      } else {
        setAuthLoading(false);
      }
    });

    const { data: authSub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        loadRemoteData(nextSession);
      } else {
        setRole(null);
      }
    });

    return () => {
      authSub.subscription.unsubscribe();
    };
  }, []);

  // Subscribe to Supabase Realtime for messages & classes
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !session) return;

    const channel = supabase
      .channel('sunovox-live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        (payload) => {
          const incoming = mapMessageFromDb(payload.new);
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'classes' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const c = mapClassFromDb(payload.new);
            setClasses((prev) => (prev.some((x) => x.id === c.id) ? prev : [c, ...prev]));
          } else if (payload.eventType === 'UPDATE') {
            const c = mapClassFromDb(payload.new);
            setClasses((prev) => prev.map((x) => (x.id === c.id ? c : x)));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [session]);

  const signInWithEmail = async (email, password) => {
    if (!supabase) return { error: new Error('Supabase not configured') };
    const res = await supabase.auth.signInWithPassword({ email, password });
    if (res.error) {
      showToast(res.error.message, 'info');
      return res;
    }
    showToast('Signed in to SUNOVOX');
    return res;
  };

  const signUpWithEmail = async ({ fullName, email, password, selectedRole }) => {
    if (!supabase) return { error: new Error('Supabase not configured') };
    const res = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, role: selectedRole || 'student' } },
    });
    if (res.error) {
      showToast(res.error.message, 'info');
      return res;
    }
    showToast(
      res.data.session
        ? 'Account created & signed in!'
        : 'Account created! Please check your email to confirm.'
    );
    return res;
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

  const logout = async () => {
    if (isSupabaseConfigured && supabase && session) {
      await supabase.auth.signOut();
    }
    setRole(null);
    setActiveTab('dashboard');
  };

  const resetDemoData = () => {
    if (isSupabaseConfigured && session) {
      loadRemoteData(session);
      showToast('Synced latest records from Supabase');
      return;
    }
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

  // --- CRUD Actions (Supabase + Local fallback) ---
  const addStudent = async (studentData) => {
    const email =
      studentData.email || `${studentData.name.toLowerCase().replace(/\s+/g, '.')}@gmail.com`;
    const nextPaymentDate =
      studentData.nextPaymentDate ||
      new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0];

    if (isSupabaseConfigured && supabase && session) {
      const { data, error } = await supabase
        .from('students')
        .insert({
          name: studentData.name,
          email,
          phone: studentData.phone,
          course: studentData.course || 'Hindustani Vocals & Bollywood',
          level: studentData.level || 'Beginner',
          plan_name: studentData.planName || 'Pro Mastery (36 Classes)',
          total_classes: Number(studentData.totalClasses) || 36,
          completed_classes: Number(studentData.completedClasses) || 0,
          teacher_id: studentData.teacherId?.length > 10 ? studentData.teacherId : null,
          fee_amount: Number(studentData.feeAmount) || 8500,
          next_payment_date: nextPaymentDate,
          status: 'active',
          city: studentData.city || 'Mumbai',
          notes: studentData.notes || '',
        })
        .select()
        .single();

      if (error) {
        showToast(error.message, 'info');
        return null;
      }
      const mapped = mapStudentFromDb(data);
      setStudents((prev) => [mapped, ...prev]);
      showToast(`${mapped.name} saved to Supabase CRM`);
      return mapped;
    }

    const newStudent = {
      id: `s-${Date.now()}`,
      name: studentData.name,
      email,
      phone: studentData.phone,
      course: studentData.course || 'Hindustani Vocals & Bollywood',
      level: studentData.level || 'Beginner',
      planName: studentData.planName || 'Pro Mastery (36 Classes)',
      totalClasses: Number(studentData.totalClasses) || 36,
      completedClasses: Number(studentData.completedClasses) || 0,
      teacherId: studentData.teacherId || 't1',
      feeAmount: Number(studentData.feeAmount) || 8500,
      nextPaymentDate,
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

  const updateStudent = async (id, patch) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    if (isSupabaseConfigured && supabase && session) {
      await supabase
        .from('students')
        .update({
          status: patch.status,
          completed_classes: patch.completedClasses,
          next_payment_date: patch.nextPaymentDate,
        })
        .eq('id', id);
    }
    showToast('Student record updated');
  };

  const addClass = async (classData) => {
    const meetLink =
      classData.meetLink ||
      `https://meet.google.com/svx-${Math.random().toString(36).slice(2, 7)}`;

    if (isSupabaseConfigured && supabase && session) {
      const { data, error } = await supabase
        .from('classes')
        .insert({
          title: classData.title,
          type: classData.type || '1-on-1',
          student_id: classData.type === '1-on-1' ? classData.studentId : null,
          batch_id: classData.type === 'group' ? classData.batchId : null,
          teacher_id: classData.teacherId?.length > 10 ? classData.teacherId : null,
          scheduled_at: classData.scheduledAt,
          duration_mins: Number(classData.durationMins) || 45,
          meet_link: meetLink,
          status: classData.status || 'upcoming',
          notes: classData.notes || '',
        })
        .select()
        .single();

      if (error) {
        showToast(error.message, 'info');
        return null;
      }
      const mapped = mapClassFromDb(data);
      setClasses((prev) => (prev.some((c) => c.id === mapped.id) ? prev : [mapped, ...prev]));
      showToast(`Class "${mapped.title}" scheduled`);
      return mapped;
    }

    const newClass = {
      id: `c-${Date.now()}`,
      title: classData.title,
      type: classData.type || '1-on-1',
      studentId: classData.type === '1-on-1' ? classData.studentId : null,
      batchId: classData.type === 'group' ? classData.batchId : null,
      teacherId: classData.teacherId || 't1',
      scheduledAt: classData.scheduledAt,
      durationMins: Number(classData.durationMins) || 45,
      meetLink,
      status: classData.status || 'upcoming',
      notes: classData.notes || '',
    };
    setClasses((prev) => [newClass, ...prev]);
    showToast(`Class "${newClass.title}" scheduled`);
    return newClass;
  };

  const updateClassStatus = async (classId, status) => {
    const target = classes.find((c) => c.id === classId);
    if (!target) return;
    const wasCompleted = target.status === 'completed';

    setClasses((prev) => prev.map((c) => (c.id === classId ? { ...c, status } : c)));

    if (isSupabaseConfigured && supabase && session) {
      await supabase.from('classes').update({ status }).eq('id', classId);
    }

    if (status === 'completed' && !wasCompleted) {
      const affectedIds =
        target.type === '1-on-1' && target.studentId
          ? [target.studentId]
          : batches.find((b) => b.id === target.batchId)?.studentIds || [];

      setStudents((prev) =>
        prev.map((s) => {
          if (!affectedIds.includes(s.id)) return s;
          const nextCompleted = Math.min(s.totalClasses, s.completedClasses + 1);
          if (isSupabaseConfigured && supabase && session) {
            supabase
              .from('students')
              .update({ completed_classes: nextCompleted })
              .eq('id', s.id);
          }
          return { ...s, completedClasses: nextCompleted };
        })
      );
      showToast('Class marked Completed — student progress updated!');
    } else if (status === 'live') {
      showToast('Class is now LIVE on Google Meet');
    } else {
      showToast(`Class marked as ${status}`);
    }
  };

  const updateClassMeetLink = async (classId, meetLink) => {
    setClasses((prev) => prev.map((c) => (c.id === classId ? { ...c, meetLink } : c)));
    if (isSupabaseConfigured && supabase && session) {
      await supabase.from('classes').update({ meet_link: meetLink }).eq('id', classId);
    }
    showToast('Google Meet link updated');
  };

  const addBatch = async (batchData) => {
    const meetLink =
      batchData.meetLink ||
      `https://meet.google.com/svx-grp-${Math.random().toString(36).slice(2, 6)}`;

    if (isSupabaseConfigured && supabase && session) {
      const { data, error } = await supabase
        .from('batches')
        .insert({
          name: batchData.name,
          course: batchData.course,
          teacher_id: batchData.teacherId?.length > 10 ? batchData.teacherId : null,
          schedule_text: batchData.scheduleText,
          meet_link: meetLink,
          max_students: Number(batchData.maxStudents) || 10,
          description: batchData.description || '',
        })
        .select()
        .single();

      if (error) {
        showToast(error.message, 'info');
        return;
      }
      setBatches((prev) => [mapBatchFromDb(data, []), ...prev]);
      showToast(`Group batch "${data.name}" created`);
      return;
    }

    const newBatch = {
      id: `b-${Date.now()}`,
      name: batchData.name,
      course: batchData.course,
      teacherId: batchData.teacherId || 't1',
      scheduleText: batchData.scheduleText,
      meetLink,
      maxStudents: Number(batchData.maxStudents) || 10,
      studentIds: batchData.studentIds || [],
      description: batchData.description || '',
    };
    setBatches((prev) => [newBatch, ...prev]);
    showToast(`Group batch "${newBatch.name}" created`);
  };

  const recordPayment = async (paymentData) => {
    const refNo = paymentData.referenceNo || `MANUAL-${Date.now().toString().slice(-5)}`;
    const paidOn = paymentData.paidOn || new Date().toISOString().split('T')[0];

    const st = students.find((s) => s.id === paymentData.studentId);
    const base =
      st?.nextPaymentDate && new Date(st.nextPaymentDate) > new Date()
        ? new Date(st.nextPaymentDate)
        : new Date();
    base.setDate(base.getDate() + 30);
    const nextDue = base.toISOString().split('T')[0];

    if (isSupabaseConfigured && supabase && session) {
      const { data, error } = await supabase
        .from('payments')
        .insert({
          student_id: paymentData.studentId,
          amount: Number(paymentData.amount),
          method: paymentData.method || 'UPI',
          reference_no: refNo,
          paid_on: paidOn,
          plan_cycle: paymentData.planCycle || 'Monthly Renewal',
          status: 'paid',
          recorded_by: session.user.id,
        })
        .select()
        .single();

      if (error) {
        showToast(error.message, 'info');
        return;
      }
      await supabase
        .from('students')
        .update({ status: 'active', next_payment_date: nextDue })
        .eq('id', paymentData.studentId);

      setPayments((prev) => [mapPaymentFromDb(data), ...prev]);
      setStudents((prev) =>
        prev.map((s) =>
          s.id === paymentData.studentId
            ? { ...s, status: 'active', nextPaymentDate: nextDue }
            : s
        )
      );
      showToast(`Payment of ₹${Number(paymentData.amount).toLocaleString('en-IN')} saved`);
      return;
    }

    const newPayment = {
      id: `p-${Date.now()}`,
      studentId: paymentData.studentId,
      amount: Number(paymentData.amount),
      method: paymentData.method || 'UPI',
      referenceNo: refNo,
      paidOn,
      planCycle: paymentData.planCycle || 'Monthly Renewal',
      status: 'paid',
    };
    setPayments((prev) => [newPayment, ...prev]);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === paymentData.studentId
          ? { ...s, status: 'active', nextPaymentDate: nextDue }
          : s
      )
    );
    showToast(`Manual payment of ₹${newPayment.amount.toLocaleString('en-IN')} recorded`);
  };

  const markPendingPaymentPaid = async (paymentId, method = 'UPI') => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;
    const paidOn = new Date().toISOString().split('T')[0];
    const refNo = `${method.toUpperCase()}/${Date.now().toString().slice(-6)}`;
    const d = new Date();
    d.setDate(d.getDate() + 30);
    const nextDue = d.toISOString().split('T')[0];

    setPayments((prev) =>
      prev.map((p) =>
        p.id === paymentId ? { ...p, status: 'paid', method, paidOn, referenceNo: refNo } : p
      )
    );
    setStudents((prev) =>
      prev.map((s) =>
        s.id === target.studentId ? { ...s, status: 'active', nextPaymentDate: nextDue } : s
      )
    );

    if (isSupabaseConfigured && supabase && session) {
      await supabase
        .from('payments')
        .update({ status: 'paid', method, paid_on: paidOn, reference_no: refNo })
        .eq('id', paymentId);
      await supabase
        .from('students')
        .update({ status: 'active', next_payment_date: nextDue })
        .eq('id', target.studentId);
    }
    showToast('Renewal marked paid & extended by 30 days');
  };

  const addDemoRequest = async (demoData) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('demo_requests')
        .insert({
          name: demoData.name,
          phone: demoData.phone,
          email: demoData.email || '',
          instrument: demoData.instrument,
          preferred_slot: demoData.preferredSlot || 'Evening (6 PM – 8 PM)',
          status: 'new',
        })
        .select()
        .maybeSingle();

      if (error) {
        showToast(error.message, 'info');
        return null;
      }
      if (data) setDemoRequests((prev) => [mapDemoFromDb(data), ...prev]);
      showToast('Free Demo class requested! We’ll contact you on WhatsApp.');
      return data;
    }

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

  const updateDemoStatus = async (demoId, patch) => {
    setDemoRequests((prev) => prev.map((d) => (d.id === demoId ? { ...d, ...patch } : d)));
    if (isSupabaseConfigured && supabase && session) {
      await supabase
        .from('demo_requests')
        .update({
          assigned_teacher_id:
            patch.assignedTeacherId?.length > 10 ? patch.assignedTeacherId : null,
          status: patch.status,
        })
        .eq('id', demoId);
    }
    showToast('Demo lead updated');
  };

  const convertDemoToStudent = async (demo) => {
    await addStudent({
      name: demo.name,
      email: demo.email,
      phone: demo.phone,
      course: demo.instrument,
      teacherId: demo.assignedTeacherId || teachers[0]?.id || 't1',
      planName: 'Starter (12 Classes)',
      totalClasses: 12,
      completedClasses: 0,
      feeAmount: 4200,
    });
    await updateDemoStatus(demo.id, { status: 'converted' });
  };

  const sendMessage = async (threadId, body) => {
    if (!body.trim()) return;
    const senderName =
      role === 'student'
        ? students.find((s) => s.id === activeStudentId)?.name || 'Student'
        : role === 'teacher'
        ? teachers.find((t) => t.id === activeTeacherId)?.name || 'Teacher'
        : 'Sunovox Admin';

    if (isSupabaseConfigured && supabase && session) {
      const { data, error } = await supabase
        .from('messages')
        .insert({
          thread_id: threadId,
          sender_id: session.user.id,
          sender_role: role || 'student',
          sender_name: senderName,
          body: body.trim(),
        })
        .select()
        .single();

      if (error) {
        showToast(error.message, 'info');
        return;
      }
      const mapped = mapMessageFromDb(data);
      setMessages((prev) =>
        prev.some((m) => m.id === mapped.id) ? prev : [...prev, mapped]
      );
      return;
    }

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
    session,
    authLoading,
    signInWithEmail,
    signUpWithEmail,
    loginAs,
    logout,
    activeTab,
    setActiveTab,
    teachers,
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
