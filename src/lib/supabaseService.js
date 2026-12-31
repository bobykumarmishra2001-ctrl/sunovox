import { supabase } from './supabase';

export const mapStudentFromDb = (r) => ({
  id: r.id,
  profileId: r.profile_id,
  name: r.name,
  email: r.email,
  phone: r.phone,
  course: r.course,
  level: r.level,
  planName: r.plan_name,
  totalClasses: r.total_classes,
  completedClasses: r.completed_classes,
  teacherId: r.teacher_id || 't1',
  feeAmount: r.fee_amount,
  nextPaymentDate: r.next_payment_date,
  status: r.status,
  joinedAt: r.joined_at,
  city: r.city || 'Mumbai',
  streakDays: r.streak_days ?? 1,
  notes: r.notes || '',
});

export const mapBatchFromDb = (r, members = []) => ({
  id: r.id,
  name: r.name,
  course: r.course,
  teacherId: r.teacher_id || 't1',
  scheduleText: r.schedule_text,
  meetLink: r.meet_link,
  maxStudents: r.max_students,
  description: r.description || '',
  studentIds: members.filter((m) => m.batch_id === r.id).map((m) => m.student_id),
});

export const mapClassFromDb = (r) => ({
  id: r.id,
  title: r.title,
  type: r.type,
  studentId: r.student_id,
  batchId: r.batch_id,
  teacherId: r.teacher_id || 't1',
  scheduledAt: r.scheduled_at,
  durationMins: r.duration_mins,
  meetLink: r.meet_link,
  status: r.status,
  notes: r.notes || '',
});

export const mapPaymentFromDb = (r) => ({
  id: r.id,
  studentId: r.student_id,
  amount: r.amount,
  method: r.method,
  referenceNo: r.reference_no || '',
  paidOn: r.paid_on,
  planCycle: r.plan_cycle || '',
  status: r.status,
});

export const mapDemoFromDb = (r) => ({
  id: r.id,
  name: r.name,
  phone: r.phone,
  email: r.email || '',
  instrument: r.instrument,
  preferredSlot: r.preferred_slot || '',
  assignedTeacherId: r.assigned_teacher_id || null,
  status: r.status,
  createdAt: r.created_at ? r.created_at.split('T')[0] : new Date().toISOString().split('T')[0],
});

export const mapMessageFromDb = (r) => ({
  id: r.id,
  threadId: r.thread_id,
  senderRole: r.sender_role,
  senderName: r.sender_name,
  body: r.body,
  timestamp: r.created_at,
});

export const mapTeacherFromDb = (r) => ({
  id: r.id,
  name: r.full_name,
  email: r.email,
  phone: r.phone || '',
  specialty: r.specialty || 'Music Mentor',
  experience: 'SUNOVOX Mentor',
  rating: 4.9,
  avatar: r.avatar_url || null,
  bio: 'Verified SUNOVOX mentor teaching live classes via Google Meet.',
});

export async function fetchAllAcademyData() {
  if (!supabase) return null;

  const [
    profilesRes,
    studentsRes,
    batchesRes,
    batchMembersRes,
    classesRes,
    paymentsRes,
    demosRes,
    messagesRes,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('role', 'teacher'),
    supabase.from('students').select('*').order('joined_at', { ascending: false }),
    supabase.from('batches').select('*').order('created_at', { ascending: false }),
    supabase.from('batch_students').select('*'),
    supabase.from('classes').select('*').order('scheduled_at', { ascending: true }),
    supabase.from('payments').select('*').order('paid_on', { ascending: false }),
    supabase.from('demo_requests').select('*').order('created_at', { ascending: false }),
    supabase.from('messages').select('*').order('created_at', { ascending: true }),
  ]);

  const members = batchMembersRes.data || [];
  return {
    teachers: (profilesRes.data || []).map(mapTeacherFromDb),
    students: (studentsRes.data || []).map(mapStudentFromDb),
    batches: (batchesRes.data || []).map((b) => mapBatchFromDb(b, members)),
    classes: (classesRes.data || []).map(mapClassFromDb),
    payments: (paymentsRes.data || []).map(mapPaymentFromDb),
    demoRequests: (demosRes.data || []).map(mapDemoFromDb),
    messages: (messagesRes.data || []).map(mapMessageFromDb),
  };
}
