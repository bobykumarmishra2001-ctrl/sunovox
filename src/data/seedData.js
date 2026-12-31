const addDays = (days) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
};

const todayAt = (hour, minute = 0, dayOffset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
};

export const TEACHERS = [
  {
    id: 't1',
    name: 'Pt. Aarav Kulkarni',
    email: 'aarav@sunovox.in',
    phone: '+91 98201 44120',
    specialty: 'Hindustani Vocals & Bollywood',
    experience: '11 yrs experience',
    rating: 4.9,
    avatar: './images/teacher-aarav.jpg',
    bio: 'Trained in Kirana Gharana with over 400+ students mentored across light classical, playback singing, and stage confidence.',
  },
  {
    id: 't2',
    name: 'Meera Nair',
    email: 'meera@sunovox.in',
    phone: '+91 98450 22914',
    specialty: 'Piano, Keyboard & Music Theory',
    experience: '8 yrs experience',
    rating: 4.8,
    avatar: null,
    bio: 'Trinity Grade 8 pianist helping beginners read chords, accompany vocals, and compose clean melodic arrangements.',
  },
  {
    id: 't3',
    name: 'Kabir Sharma',
    email: 'kabir@sunovox.in',
    phone: '+91 98112 78540',
    specialty: 'Acoustic & Electric Guitar',
    experience: '9 yrs experience',
    rating: 4.9,
    avatar: null,
    bio: 'Session guitarist focusing on strumming grooves, fingerstyle fundamentals, ear training, and Bollywood acoustic covers.',
  },
];

export const INITIAL_STUDENTS = [
  {
    id: 's1',
    name: 'Rohan Verma',
    email: 'rohan.verma@gmail.com',
    phone: '+91 98765 43210',
    course: 'Hindustani Vocals & Bollywood',
    level: 'Intermediate',
    planName: 'Pro Mastery (36 Classes)',
    totalClasses: 36,
    completedClasses: 12,
    teacherId: 't1',
    feeAmount: 8500,
    nextPaymentDate: addDays(18),
    status: 'active',
    joinedAt: addDays(-62),
    city: 'Mumbai',
    streakDays: 6,
    notes: 'Strong upper-octave control. Currently polishing Raag Yaman bandish and breath stability.',
  },
  {
    id: 's2',
    name: 'Ananya Iyer',
    email: 'ananya.iyer@gmail.com',
    phone: '+91 97410 33890',
    course: 'Piano & Music Theory',
    level: 'Beginner',
    planName: 'Foundation (24 Classes)',
    totalClasses: 24,
    completedClasses: 19,
    teacherId: 't2',
    feeAmount: 6500,
    nextPaymentDate: addDays(3),
    status: 'renewal_due',
    joinedAt: addDays(-80),
    city: 'Bengaluru',
    streakDays: 4,
    notes: 'Preparing for chord inversion assessment. Renewal reminder scheduled.',
  },
  {
    id: 's3',
    name: 'Siddharth Rao',
    email: 'siddharth.r@outlook.com',
    phone: '+91 98991 12045',
    course: 'Acoustic Guitar',
    level: 'Beginner',
    planName: 'Pro Mastery (36 Classes)',
    totalClasses: 36,
    completedClasses: 8,
    teacherId: 't3',
    feeAmount: 7800,
    nextPaymentDate: addDays(25),
    status: 'active',
    joinedAt: addDays(-34),
    city: 'Pune',
    streakDays: 9,
    notes: 'Mastering open chord transitions (G, C, D, Em). Very consistent riyaz.',
  },
  {
    id: 's4',
    name: 'Priya Menon',
    email: 'priya.menon@gmail.com',
    phone: '+91 99102 66421',
    course: 'Hindustani Vocals & Bollywood',
    level: 'Advanced',
    planName: 'Pro Mastery (36 Classes)',
    totalClasses: 36,
    completedClasses: 34,
    teacherId: 't1',
    feeAmount: 8500,
    nextPaymentDate: addDays(-2),
    status: 'renewal_due',
    joinedAt: addDays(-120),
    city: 'Delhi',
    streakDays: 12,
    notes: 'Finishing final 2 classes of current cycle. Interested in renewing 36-class pack.',
  },
  {
    id: 's5',
    name: 'Dev Patel',
    email: 'dev.patel@gmail.com',
    phone: '+91 98250 90112',
    course: 'Acoustic Guitar',
    level: 'Intermediate',
    planName: 'Foundation (24 Classes)',
    totalClasses: 24,
    completedClasses: 14,
    teacherId: 't3',
    feeAmount: 6800,
    nextPaymentDate: addDays(11),
    status: 'active',
    joinedAt: addDays(-54),
    city: 'Ahmedabad',
    streakDays: 3,
    notes: 'Working on barre chords and fingerstyle ballad intros.',
  },
  {
    id: 's6',
    name: 'Kavya Joshi',
    email: 'kavya.joshi@gmail.com',
    phone: '+91 96504 51208',
    course: 'Piano & Music Theory',
    level: 'Beginner',
    planName: 'Starter (12 Classes)',
    totalClasses: 12,
    completedClasses: 5,
    teacherId: 't2',
    feeAmount: 4200,
    nextPaymentDate: addDays(6),
    status: 'active',
    joinedAt: addDays(-24),
    city: 'Jaipur',
    streakDays: 2,
    notes: 'Learning staff notation basics and C major scales with both hands.',
  },
];

export const INITIAL_BATCHES = [
  {
    id: 'b1',
    name: 'Evening Riyaz & Sur Circle',
    course: 'Hindustani Vocals & Bollywood',
    teacherId: 't1',
    scheduleText: 'Tue & Thu · 7:30 PM IST',
    meetLink: 'https://meet.google.com/svx-riyaz-01',
    maxStudents: 10,
    studentIds: ['s1', 's4'],
    description: 'Group voice warm-up, alankaar speed drills, and live feedback on Bollywood phrases.',
  },
  {
    id: 'b2',
    name: 'Weekend Acoustic Jam Lab',
    course: 'Acoustic Guitar',
    teacherId: 't3',
    scheduleText: 'Sat & Sun · 11:00 AM IST',
    meetLink: 'https://meet.google.com/svx-jam-02',
    maxStudents: 12,
    studentIds: ['s3', 's5'],
    description: 'Live rhythm strumming, chord progressions, and group sing-along jam sessions.',
  },
  {
    id: 'b3',
    name: 'Chord Theory Foundations',
    course: 'Piano & Music Theory',
    teacherId: 't2',
    scheduleText: 'Mon & Wed · 6:00 PM IST',
    meetLink: 'https://meet.google.com/svx-keys-03',
    maxStudents: 8,
    studentIds: ['s2', 's6'],
    description: 'Practical ear training, major/minor triads, and song accompaniment patterns.',
  },
];

export const INITIAL_CLASSES = [
  {
    id: 'c1',
    title: 'Raag Yaman — Bandish & Breath Control',
    type: '1-on-1',
    studentId: 's1',
    batchId: null,
    teacherId: 't1',
    scheduledAt: todayAt(18, 30, 0),
    durationMins: 45,
    meetLink: 'https://meet.google.com/svx-rohan-yaman',
    status: 'live',
    notes: 'Bring tanpura app set to C# (Kali 1). Review previous alankaar recording.',
  },
  {
    id: 'c2',
    title: 'Evening Riyaz & Sur Circle',
    type: 'group',
    studentId: null,
    batchId: 'b1',
    teacherId: 't1',
    scheduledAt: todayAt(19, 30, 1),
    durationMins: 60,
    meetLink: 'https://meet.google.com/svx-riyaz-01',
    status: 'upcoming',
    notes: 'Open chorus practice + Bollywood melodic phrasing.',
  },
  {
    id: 'c3',
    title: 'Expression & Dynamics in Bollywood Covers',
    type: '1-on-1',
    studentId: 's1',
    batchId: null,
    teacherId: 't1',
    scheduledAt: todayAt(18, 30, 3),
    durationMins: 45,
    meetLink: 'https://meet.google.com/svx-rohan-expr',
    status: 'upcoming',
    notes: 'Song selection: Lag Jaa Gale & Kun Faya Kun chorus dynamics.',
  },
  {
    id: 'c4',
    title: 'Alankaar Drills & Pitch Stability',
    type: '1-on-1',
    studentId: 's1',
    batchId: null,
    teacherId: 't1',
    scheduledAt: todayAt(18, 30, -2),
    durationMins: 45,
    meetLink: 'https://meet.google.com/svx-rohan-past1',
    status: 'completed',
    notes: 'Great control on Mandra Saptak notes. Keep 15 min morning humming.',
  },
  {
    id: 'c5',
    title: 'Taal Teentaal Introduction',
    type: '1-on-1',
    studentId: 's1',
    batchId: null,
    teacherId: 't1',
    scheduledAt: todayAt(18, 30, -5),
    durationMins: 45,
    meetLink: 'https://meet.google.com/svx-rohan-past2',
    status: 'completed',
    notes: 'Practiced counting 16 beats with clap patterns cleanly.',
  },
  {
    id: 'c6',
    title: 'Chord Inversions & Left Hand Patterns',
    type: '1-on-1',
    studentId: 's2',
    batchId: null,
    teacherId: 't2',
    scheduledAt: todayAt(17, 0, 0),
    durationMins: 45,
    meetLink: 'https://meet.google.com/svx-ananya-keys',
    status: 'upcoming',
    notes: 'Focus on smooth transition from F major to G7.',
  },
  {
    id: 'c7',
    title: 'Open Strumming Grooves & Tempo',
    type: '1-on-1',
    studentId: 's3',
    batchId: null,
    teacherId: 't3',
    scheduledAt: todayAt(20, 0, 0),
    durationMins: 45,
    meetLink: 'https://meet.google.com/svx-sid-gtr',
    status: 'upcoming',
    notes: 'Use metronome at 84 BPM for DDUUDU pattern.',
  },
  {
    id: 'c8',
    title: 'Concert Rehearsal — Raag Bhairav',
    type: '1-on-1',
    studentId: 's4',
    batchId: null,
    teacherId: 't1',
    scheduledAt: todayAt(16, 0, 1),
    durationMins: 60,
    meetLink: 'https://meet.google.com/svx-priya-bhairav',
    status: 'upcoming',
    notes: 'Full recital run-through before renewal evaluation.',
  },
  {
    id: 'c9',
    title: 'Weekend Acoustic Jam Lab',
    type: 'group',
    studentId: null,
    batchId: 'b2',
    teacherId: 't3',
    scheduledAt: todayAt(11, 0, 2),
    durationMins: 60,
    meetLink: 'https://meet.google.com/svx-jam-02',
    status: 'upcoming',
    notes: 'Pick one unplugged Hindi song to jam together.',
  },
];

export const INITIAL_PAYMENTS = [
  {
    id: 'p1',
    studentId: 's1',
    amount: 8500,
    method: 'UPI',
    referenceNo: 'UPI/60184592014',
    paidOn: addDays(-12),
    planCycle: '36-Class Pack (Installment 2)',
    status: 'paid',
  },
  {
    id: 'p2',
    studentId: 's3',
    amount: 7800,
    method: 'Bank Transfer',
    referenceNo: 'IMPS/901283746',
    paidOn: addDays(-5),
    planCycle: 'Pro Mastery (36 Classes)',
    status: 'paid',
  },
  {
    id: 'p3',
    studentId: 's5',
    amount: 6800,
    method: 'UPI',
    referenceNo: 'UPI/60181122993',
    paidOn: addDays(-19),
    planCycle: 'Foundation (24 Classes)',
    status: 'paid',
  },
  {
    id: 'p4',
    studentId: 's2',
    amount: 6500,
    method: 'UPI',
    referenceNo: 'PENDING-INV-204',
    paidOn: addDays(3),
    planCycle: 'Foundation Renewal (24 Classes)',
    status: 'pending',
  },
  {
    id: 'p5',
    studentId: 's4',
    amount: 8500,
    method: 'Bank Transfer',
    referenceNo: 'PENDING-INV-205',
    paidOn: addDays(-2),
    planCycle: 'Pro Mastery Renewal (36 Classes)',
    status: 'pending',
  },
  {
    id: 'p6',
    studentId: 's6',
    amount: 4200,
    method: 'Cash',
    referenceNo: 'RCPT-SVX-1092',
    paidOn: addDays(-24),
    planCycle: 'Starter (12 Classes)',
    status: 'paid',
  },
];

export const INITIAL_DEMO_REQUESTS = [
  {
    id: 'd1',
    name: 'Ishaan Deshmukh',
    phone: '+91 98230 11223',
    email: 'ishaan.d@gmail.com',
    instrument: 'Hindustani Vocals',
    preferredSlot: 'Evening (6 PM – 8 PM)',
    assignedTeacherId: 't1',
    status: 'scheduled',
    createdAt: addDays(-1),
  },
  {
    id: 'd2',
    name: 'Neha Kapoor',
    phone: '+91 98180 77812',
    email: 'neha.kapoor@gmail.com',
    instrument: 'Acoustic Guitar',
    preferredSlot: 'Weekend Morning',
    assignedTeacherId: null,
    status: 'new',
    createdAt: addDays(0),
  },
  {
    id: 'd3',
    name: 'Arjun Malhotra',
    phone: '+91 98711 54098',
    email: 'arjun.m@gmail.com',
    instrument: 'Piano & Keyboard',
    preferredSlot: 'Afternoon (4 PM – 6 PM)',
    assignedTeacherId: 't2',
    status: 'new',
    createdAt: addDays(-2),
  },
];

export const INITIAL_MESSAGES = [
  {
    id: 'm1',
    threadId: 's1-t1',
    senderRole: 'teacher',
    senderName: 'Pt. Aarav Kulkarni',
    body: 'Namaste Rohan! Wonderful progress on the Raag Yaman sargam last session. Keep humming on C# for 10 minutes before we join today.',
    timestamp: todayAt(10, 15, 0),
  },
  {
    id: 'm2',
    threadId: 's1-t1',
    senderRole: 'student',
    senderName: 'Rohan Verma',
    body: 'Thank you sir! I practiced the alankaar drills with the tanpura app. Can we also check the high Ga transition in today’s class?',
    timestamp: todayAt(11, 2, 0),
  },
  {
    id: 'm3',
    threadId: 's1-t1',
    senderRole: 'teacher',
    senderName: 'Pt. Aarav Kulkarni',
    body: 'Bilkul! We’ll dedicate the first 15 minutes to upper-octave smoothness and breath support. See you at 6:30 PM on Google Meet.',
    timestamp: todayAt(11, 14, 0),
  },
  {
    id: 'm4',
    threadId: 's4-t1',
    senderRole: 'student',
    senderName: 'Priya Menon',
    body: 'Sir, should I prepare the drut bandish in Teentaal for tomorrow’s rehearsal?',
    timestamp: todayAt(14, 30, 0),
  },
  {
    id: 'm5',
    threadId: 's2-t2',
    senderRole: 'teacher',
    senderName: 'Meera Nair',
    body: 'Hi Ananya, try practicing the F major inversion slowly with a soft wrist today.',
    timestamp: todayAt(12, 45, 0),
  },
];

export const INITIAL_PRACTICE_TRACKS = [
  {
    id: 'pt1',
    module: 'Module 01 · Breath & Swara Setup',
    title: 'Morning Kharaj & Omkar Warm-up',
    duration: '12 min daily',
    done: true,
    notes: 'Sustain Sa softly for 16 counts without throat tension.',
  },
  {
    id: 'pt2',
    module: 'Module 01 · Breath & Swara Setup',
    title: 'Alankaars 1–5 in C# (Kali 1)',
    duration: '15 min daily',
    done: true,
    notes: 'Start at 70 BPM, move up to 100 BPM cleanly.',
  },
  {
    id: 'pt3',
    module: 'Module 02 · Raag Yaman Foundations',
    title: 'Aaroha, Avroha & Pakad Fluency',
    duration: '10 min daily',
    done: false,
    notes: 'Focus on Ma (Tivra) landing smoothly.',
  },
  {
    id: 'pt4',
    module: 'Module 02 · Raag Yaman Foundations',
    title: 'Bollywood Phrase Application — Lag Jaa Gale',
    duration: '15 min',
    done: false,
    notes: 'Record a 60-second voice note and share in Teacher Chat.',
  },
];

export const REVENUE_CHART_DATA = [
  { month: 'Jul', revenue: 38500, students: 12 },
  { month: 'Aug', revenue: 46200, students: 15 },
  { month: 'Sep', revenue: 54000, students: 19 },
  { month: 'Oct', revenue: 62800, students: 22 },
  { month: 'Nov', revenue: 71400, students: 26 },
  { month: 'Dec', revenue: 84200, students: 31 },
];

export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatShortDateTime = (isoStr) => {
  if (!isoStr) return '—';
  const d = new Date(isoStr);
  const now = new Date();
  const isToday = d.toDateString() === now.toDateString();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const isTomorrow = d.toDateString() === tomorrow.toDateString();
  const time = d.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
  if (isToday) return `Today, ${time}`;
  if (isTomorrow) return `Tomorrow, ${time}`;
  return `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${time}`;
};

export const daysUntil = (dateStr) => {
  if (!dateStr) return null;
  const target = new Date(`${dateStr.split('T')[0]}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
};

export const getInitials = (name = '') =>
  name
    .replace(/^(Pt\.|Dr\.|Mr\.|Ms\.)\s+/i, '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0].toUpperCase())
    .join('');
