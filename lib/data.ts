import { Student, Teacher, Attendance, Task, LeaveRequest, Announcement, News, Admin, Schedule } from './types';

export const students: Student[] = [
  {
    id: '33333333-3333-3333-3333-333333333301',
    nisn: '0091000001',
    password: 'siswa123',
    name: 'Raka Pratama Wijaya',
    class: 'X',
    gender: 'L',
    birthDate: '2010-03-15',
    address: 'Perum Griya Cendekia Blok A2 No. 5, Kota Bogor',
    phone: '081311110001',
    parentName: 'Hendra Wijaya',
    parentPhone: '081322220001',
    createdAt: '2026-07-01'
  },
  {
    id: '33333333-3333-3333-3333-333333333302',
    nisn: '0091000002',
    password: 'siswa123',
    name: 'Nadia Putri Azzahra',
    class: 'X',
    gender: 'P',
    birthDate: '2010-07-22',
    address: 'Jl. Pajajaran Indah No. 19, Kota Bogor',
    phone: '081311110002',
    parentName: 'Sulastri',
    parentPhone: '081322220002',
    createdAt: '2026-07-01'
  },
  {
    id: '33333333-3333-3333-3333-333333333303',
    nisn: '0081000003',
    password: 'siswa123',
    name: 'Fajar Nugraha',
    class: 'XI',
    gender: 'L',
    birthDate: '2009-01-10',
    address: 'Jl. Dramaga Permai No. 44, Kota Bogor',
    phone: '081311110003',
    parentName: 'Agus Nugraha',
    parentPhone: '081322220003',
    createdAt: '2025-07-01'
  },
  {
    id: '33333333-3333-3333-3333-333333333304',
    nisn: '0081000004',
    password: 'siswa123',
    name: 'Kayla Maharani',
    class: 'XI',
    gender: 'P',
    birthDate: '2009-09-05',
    address: 'Taman Yasmin Sektor VI No. 11, Kota Bogor',
    phone: '081311110004',
    parentName: 'Ratna Dewi',
    parentPhone: '081322220004',
    createdAt: '2025-07-01'
  },
  {
    id: '33333333-3333-3333-3333-333333333305',
    nisn: '0071000005',
    password: 'siswa123',
    name: 'Dimas Aditya Saputra',
    class: 'XII',
    gender: 'L',
    birthDate: '2008-04-18',
    address: 'Jl. Soleh Iskandar No. 72, Kota Bogor',
    phone: '081311110005',
    parentName: 'Bambang Saputra',
    parentPhone: '081322220005',
    createdAt: '2024-07-01'
  },
  {
    id: '33333333-3333-3333-3333-333333333306',
    nisn: '0071000006',
    password: 'siswa123',
    name: 'Aulia Rahma Salsabila',
    class: 'XII',
    gender: 'P',
    birthDate: '2008-11-30',
    address: 'Bukit Cimanggu City Blok C5, Kota Bogor',
    phone: '081311110006',
    parentName: 'Taufik Hidayat',
    parentPhone: '081322220006',
    createdAt: '2024-07-01'
  }
];

export const teachers: any[] = [
  {
    id: '22222222-2222-2222-2222-222222222201',
    nip: '198503102010011008',
    password: 'guru123',
    name: 'Budi Santoso, S.Pd., M.Si.',
    email: 'budi.santoso@smacendekianusantara.sch.id',
    subject: 'Matematika',
    position: 'Wakasek Kurikulum'
  },
  {
    id: '22222222-2222-2222-2222-222222222202',
    nip: '199008212016042003',
    password: 'guru123',
    name: 'Siti Rahmawati, S.Pd.',
    email: 'siti.rahma@smacendekianusantara.sch.id',
    subject: 'Bahasa Inggris',
    position: 'Wali Kelas XI'
  },
  {
    id: '22222222-2222-2222-2222-222222222203',
    nip: '198711052014021002',
    password: 'guru123',
    name: 'Dedi Kurniawan, M.Pd.',
    email: 'dedi.kurniawan@smacendekianusantara.sch.id',
    subject: 'Fisika & Informatika',
    position: 'Wali Kelas XII'
  }
];

export const admins: Admin[] = [
  {
    id: '11111111-1111-1111-1111-111111111101',
    username: 'admin',
    password: 'admin123',
    name: 'Rina Marlina, S.Kom.',
    role: 'staff',
    email: 'admin@smacendekianusantara.sch.id',
    phone: '081299008877',
    createdAt: '2024-07-01'
  }
];

export const attendances: Attendance[] = [];
export const tasks: Task[] = [];
export const leaveRequests: LeaveRequest[] = [];
export const announcements: Announcement[] = [];
export const news: News[] = [];
export const schedules: Schedule[] = [];

export const getStudentByNisn = (nisn: string) =>
  students.find((s: any) => s.nisn === nisn);

export const getStudentById = (id: string) =>
  students.find((s: any) => s.id === id);

export function getScheduleByTeacher(teacherName: string) {
  return [
    { id: 'j-1', day: 'Senin', time: '07:30 - 09:00', subject: 'Matematika', class: 'X' },
    { id: 'j-2', day: 'Rabu', time: '09:30 - 11:00', subject: 'Matematika', class: 'XI' }
  ];
}

export function getTasksByTeacher(teacherName: string) {
  return [
    { id: 't-1', title: 'Latihan Soal Bab 1', class: 'X', deadline: 'Besok', status: 'Aktif' }
  ];
}

export function getTeacherByNip(nip: string): Teacher | undefined {
  return teachers.find(t => t.nip === nip);
}

export function getTeacherById(id: string): Teacher | undefined {
  return teachers.find(t => t.id === id);
}

export function getAttendanceByPerson(
  personId: string,
  personType: 'student' | 'teacher'
): Attendance[] {
  return attendances.filter(
    a => a.personId === personId && a.personType === personType
  );
}

export function getTasksByClass(className: string): Task[] {
  return tasks.filter(t => t.targetClass === className);
}

export function getScheduleByClass(className: string): Schedule[] {
  return schedules.filter(s => s.class === className);
}

export const studentsFixed = students.map((s) => ({
  ...s,
  created_at: s.createdAt
}));
