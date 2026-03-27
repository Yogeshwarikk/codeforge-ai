import { v4 as uuidv4 } from 'uuid';

// In-memory store — works on Vercel serverless
const store: {
  users: User[];
  assignments: Assignment[];
  attendance: AttendanceRecord[];
  timetable: TimetableEntry[];
  notes: Note[];
} = {
  users: [],
  assignments: [],
  attendance: [],
  timetable: [],
  notes: [],
};

// --- Users ---
export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  createdAt: string;
}

export const users = {
  findByEmail: (email: string): User | undefined =>
    store.users.find(u => u.email === email),
  findById: (id: string): User | undefined =>
    store.users.find(u => u.id === id),
  create: (data: Omit<User, 'id' | 'createdAt'>): User => {
    const user: User = { ...data, id: uuidv4(), createdAt: new Date().toISOString() };
    store.users.push(user);
    return user;
  },
};

// --- Assignments ---
export interface Assignment {
  id: string;
  userId: string;
  title: string;
  subject: string;
  deadline: string;
  description?: string;
  completed: boolean;
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
}

export const assignments = {
  findByUser: (userId: string): Assignment[] =>
    store.assignments.filter(a => a.userId === userId),
  findById: (id: string): Assignment | undefined =>
    store.assignments.find(a => a.id === id),
  create: (data: Omit<Assignment, 'id' | 'createdAt'>): Assignment => {
    const item: Assignment = { ...data, id: uuidv4(), createdAt: new Date().toISOString() };
    store.assignments.push(item);
    return item;
  },
  update: (id: string, data: Partial<Assignment>): Assignment | null => {
    const idx = store.assignments.findIndex(a => a.id === id);
    if (idx === -1) return null;
    store.assignments[idx] = { ...store.assignments[idx], ...data };
    return store.assignments[idx];
  },
  delete: (id: string): boolean => {
    const before = store.assignments.length;
    store.assignments = store.assignments.filter(a => a.id !== id);
    return store.assignments.length < before;
  },
};

// --- Attendance ---
export interface AttendanceRecord {
  id: string;
  userId: string;
  subject: string;
  totalClasses: number;
  attendedClasses: number;
  updatedAt: string;
}

export const attendance = {
  findByUser: (userId: string): AttendanceRecord[] =>
    store.attendance.filter(a => a.userId === userId),
  findById: (id: string): AttendanceRecord | undefined =>
    store.attendance.find(a => a.id === id),
  create: (data: Omit<AttendanceRecord, 'id' | 'updatedAt'>): AttendanceRecord => {
    const item: AttendanceRecord = { ...data, id: uuidv4(), updatedAt: new Date().toISOString() };
    store.attendance.push(item);
    return item;
  },
  update: (id: string, data: Partial<AttendanceRecord>): AttendanceRecord | null => {
    const idx = store.attendance.findIndex(a => a.id === id);
    if (idx === -1) return null;
    store.attendance[idx] = { ...store.attendance[idx], ...data, updatedAt: new Date().toISOString() };
    return store.attendance[idx];
  },
  delete: (id: string): boolean => {
    const before = store.attendance.length;
    store.attendance = store.attendance.filter(a => a.id !== id);
    return store.attendance.length < before;
  },
};

// --- Timetable ---
export interface TimetableEntry {
  id: string;
  userId: string;
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  room?: string;
  teacher?: string;
  color?: string;
}

export const timetable = {
  findByUser: (userId: string): TimetableEntry[] =>
    store.timetable.filter(t => t.userId === userId),
  create: (data: Omit<TimetableEntry, 'id'>): TimetableEntry => {
    const item: TimetableEntry = { ...data, id: uuidv4() };
    store.timetable.push(item);
    return item;
  },
  update: (id: string, data: Partial<TimetableEntry>): TimetableEntry | null => {
    const idx = store.timetable.findIndex(t => t.id === id);
    if (idx === -1) return null;
    store.timetable[idx] = { ...store.timetable[idx], ...data };
    return store.timetable[idx];
  },
  delete: (id: string): boolean => {
    const before = store.timetable.length;
    store.timetable = store.timetable.filter(t => t.id !== id);
    return store.timetable.length < before;
  },
};

// --- Notes ---
export interface Note {
  id: string;
  userId: string;
  title: string;
  content: string;
  subject?: string;
  tags: string[];
  pdfData?: string;
  pdfName?: string;
  createdAt: string;
  updatedAt: string;
}

export const notes = {
  findByUser: (userId: string): Note[] =>
    store.notes.filter(n => n.userId === userId),
  findById: (id: string): Note | undefined =>
    store.notes.find(n => n.id === id),
  create: (data: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note => {
    const now = new Date().toISOString();
    const item: Note = { ...data, id: uuidv4(), createdAt: now, updatedAt: now };
    store.notes.push(item);
    return item;
  },
  update: (id: string, data: Partial<Note>): Note | null => {
    const idx = store.notes.findIndex(n => n.id === id);
    if (idx === -1) return null;
    store.notes[idx] = { ...store.notes[idx], ...data, updatedAt: new Date().toISOString() };
    return store.notes[idx];
  },
  delete: (id: string): boolean => {
    const before = store.notes.length;
    store.notes = store.notes.filter(n => n.id !== id);
    return store.notes.length < before;
  },
};
