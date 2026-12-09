export interface Student {
  id: string;
  nisn: string;
  password?: string; //
  name: string;
  class: string;
  gender: 'L' | 'P';
  birthDate: string;
  address: string;
  phone: string;
  parentName: string;
  parentPhone: string;
  photo?: string;
  createdAt: string;
}

export interface Teacher {
  id: string;
  nip: string;
  password?: string; //
  name: string;
  // ... (property lainnya)
}

export interface Attendance {
  id: string;
  personId: string;
  personType: 'student' | 'teacher';
  date: string;
  time: string;
  status: 'hadir' | 'izin' | 'sakit' | 'alpha';
  scannedBy: string;
  note?: string;
}

export interface Task {
  id: string;
  teacherId: string;
  teacherName: string;
  subject: string;
  title: string;
  description: string;
  dueDate: string;
  targetClass: string;
  fileUrl?: string;
  createdAt: string;
}

export interface LeaveRequest {
  id: string;
  teacherId: string;
  teacherName: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  author: string;
  targetAudience: 'all' | 'students' | 'teachers' | 'staff';
  createdAt: string;
}

export interface News {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  category: string;
  createdAt: string;
}

export interface Admin {
  id: string;
  username: string;
  password?: string; //
  name: string;
  role: 'principal' | 'staff' | 'admin';
  email: string;
  phone: string;
  createdAt: string;
}
export interface User {
  id: string;
  name: string;
  role: 'student' | 'teacher' | 'staff' | 'admin';
  data: Student | Teacher | Admin;
}

export interface Schedule {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  subject: string;
  class: string;
  teacherId: string;
  teacherName: string;
  room: string;
}
