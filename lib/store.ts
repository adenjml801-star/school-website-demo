import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Attendance, Task, LeaveRequest, Announcement } from './types';
import { students, teachers, admins } from './data';

// 1. AUTH STORE
interface AuthState {
  user: User | null;
  login: (role: 'student' | 'teacher' | 'staff' | 'admin', username: string, password: string) => boolean;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      login: (role, username, password) => {
        let foundUser: any = null;

        // Logika login terpusat
        if (role === 'student') {
          foundUser = students.find(s => s.nisn === username && s.password === password);
        } else if (role === 'teacher') {
          foundUser = teachers.find(t => t.nip === username && t.password === password);
        } else {
          // Buat Admin & Staff (karena digabung di array 'admins')
          foundUser = admins.find(a => a.username === username && a.password === password);
        }

        if (foundUser) {
        set({
  user: {
    id: foundUser.id,
    name: foundUser.name,
    role: foundUser.role ?? role,
    data: foundUser
  }
});
          return true;
        }
        return false;
      },
      logout: () => set({ user: null })
    }),
    { name: 'auth-storage' }
  )
);

// 2. DATA STORE
interface DataState {
  attendances: Attendance[];
  tasks: Task[];
  leaveRequests: LeaveRequest[];
  announcements: Announcement[];
  addAttendance: (a: Omit<Attendance, 'id'>) => void;
}

export const useDataStore = create<DataState>()(
  persist(
    (set) => ({
      attendances: [],
      tasks: [],
      leaveRequests: [],
      announcements: [],
      addAttendance: (a) => set((s) => ({ attendances: [...s.attendances, { ...a, id: Date.now().toString() }] }))
    }),
    { name: 'data-storage' }
  )
);