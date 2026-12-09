import { Student, Teacher, Attendance, Task, LeaveRequest, Announcement, News, Admin, Schedule } from './types';

// Sample Students
export const students = [
  {
    id: '1',
    nisn: '78642601',
    password: 'ade123',
    name: 'ADE',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 1',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '2',
    nisn: '3097657849',
    password: 'ahmad123',
    name: 'AHMAD NAZIR',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 2',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '3',
    nisn: '107212805',
    password: 'aliya123',
    name: 'ALIYA AL AZHAR',
    class: 'KELAS 10',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 3',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '4',
    nisn: '3105362269',
    password: 'alvin123',
    name: 'Alvin Julianto',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 4',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '5',
    nisn: '91119761',
    password: 'dea123',
    name: 'DEA ANANDA',
    class: 'KELAS 10',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 5',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '6',
    nisn: '3096886854',
    password: 'dhea123',
    name: 'Dhea Setiawati',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 6',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '7',
    nisn: '106597122',
    password: 'galih123',
    name: 'GALIH MAULANA',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 7',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '8',
    nisn: '101322775',
    password: 'irwansyah123',
    name: 'Irwansyah',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 8',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '9',
    nisn: '105825310',
    password: 'julia123',
    name: 'JULIA RAHMAWATI',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 9',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '10',
    nisn: '109523612',
    password: 'm123',
    name: 'M SEVILLA AXA',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 10',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '11',
    nisn: '3092909427',
    password: 'm123',
    name: 'M. ARRAFI',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 11',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '12',
    nisn: '3107519688',
    password: 'moh123',
    name: 'MOH. WAFDI ABDILLAH',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 12',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '13',
    nisn: '109179146',
    password: 'mohamad123',
    name: 'MOHAMAD RIFKY',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 13',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '14',
    nisn: '103152936',
    password: 'muhamad123',
    name: 'MUHAMAD ERIK SEPTIAN',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 14',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '15',
    nisn: '106409431',
    password: 'muhamad123',
    name: 'MUHAMAD KAIS MUZAQQI',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 15',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '16',
    nisn: '3105859256',
    password: 'muhamad123',
    name: 'MUHAMAD REZA SAPUTRA',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 16',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '17',
    nisn: '98799498',
    password: 'muhamad123',
    name: 'MUHAMAD REZKY HIDAYAT',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 17',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '18',
    nisn: '3091018316',
    password: 'muhammad123',
    name: 'MUHAMMAD DARUL ZINAN',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 18',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '19',
    nisn: '98632370',
    password: 'nendi123',
    name: 'NENDI SENJAYA',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 19',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '20',
    nisn: '103355218',
    password: 'repiyansah123',
    name: 'REPIYANSAH',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 20',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '21',
    nisn: '3093268901',
    password: 'reva123',
    name: 'REVA LESTARI',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 21',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '22',
    nisn: '3096912563',
    password: 'rido123',
    name: 'Rido Ilahi',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 22',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '23',
    nisn: '103851682',
    password: 'siti123',
    name: 'SITI ASRIA NURYANTI',
    class: 'KELAS 10',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 23',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '24',
    nisn: '99287260',
    password: 'stepani123',
    name: 'STEPANI NOVIYANTI',
    class: 'KELAS 10',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 24',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '25',
    nisn: '84699258',
    password: 'aditya123',
    name: 'ADITYA FEBRIANSYAH',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 25',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '26',
    nisn: '97317987',
    password: 'aldiansyah123',
    name: 'ALDIANSYAH',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 26',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '27',
    nisn: '3090742775',
    password: 'angga123',
    name: 'ANGGA MAULANA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 27',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '28',
    nisn: '3096263184',
    password: 'anggita123',
    name: 'ANGGITA AHMI DERA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 28',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '29',
    nisn: '3089208068',
    password: 'anita123',
    name: 'ANITA KURNIAWATI',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 29',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '30',
    nisn: '85581367',
    password: 'azka123',
    name: 'AZKA TAZKIATUDDIN',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 30',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '31',
    nisn: '92476344',
    password: 'dara123',
    name: 'DARA SRI FATUNNISA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 31',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '32',
    nisn: '3084275146',
    password: 'deni123',
    name: 'DENI PRASETIA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 32',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '33',
    nisn: '93990989',
    password: 'desta123',
    name: 'DESTA SAPUTRA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 33',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '34',
    nisn: '86418376',
    password: 'dika123',
    name: 'DIKA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 34',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '35',
    nisn: '86541323',
    password: 'faiz123',
    name: 'FAIZ MAHFUDZ ABDURAHMAN',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 35',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '36',
    nisn: '92004533',
    password: 'farrel123',
    name: 'FARREL DANIAL',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 36',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '37',
    nisn: '91205301',
    password: 'gina123',
    name: 'GINA MUPARIHAH',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 37',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '38',
    nisn: '3093979693',
    password: 'hana123',
    name: 'HANA DALILAH',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 38',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '39',
    nisn: '93384678',
    password: 'hilal123',
    name: 'HILAL FADILAH',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 39',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '40',
    nisn: '97867432',
    password: 'is123',
    name: 'IS CAHYANI',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 40',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '41',
    nisn: '74244077',
    password: 'jahrotussita123',
    name: 'JAHROTUSSITA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 41',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '42',
    nisn: '86301115',
    password: 'keysa123',
    name: 'KEYSA AMELIA PUTRI',
    class: 'KELAS 11',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 42',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '43',
    nisn: '3091374645',
    password: 'm123',
    name: 'M. Nur Firdaus',
    class: 'KELAS 11',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 43',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '44',
    nisn: '72505343',
    password: 'm123',
    name: 'M. WILDAN SUROZUDIN',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 44',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '45',
    nisn: '94515532',
    password: 'maura123',
    name: 'MAURA ZASKIA ANDRAINI',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 45',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '46',
    nisn: '86620607',
    password: 'muh123',
    name: 'MUH ILHAM',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 46',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '47',
    nisn: '93854611',
    password: 'muhamad123',
    name: 'Muhamad Diki Wahyudi',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 47',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '48',
    nisn: '92849366',
    password: 'muhamad123',
    name: 'MUHAMAD FIKRI ALPIANSAH',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 48',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '49',
    nisn: '99883476',
    password: 'muhamad123',
    name: 'MUHAMAD HABIL MAULANA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 49',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '50',
    nisn: '84376934',
    password: 'muhamad123',
    name: 'MUHAMAD IKSAN NUGRAHA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 50',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '51',
    nisn: '98090688',
    password: 'muhamad123',
    name: 'MUHAMAD RAFI NUGRAHA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 51',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '52',
    nisn: '95714971',
    password: 'muhamad123',
    name: 'MUHAMAD RAPLI',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 52',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '53',
    nisn: '96400539',
    password: 'muhamad123',
    name: 'MUHAMAD TIJAN',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 53',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '54',
    nisn: '3091111637',
    password: 'muhammad123',
    name: 'MUHAMMAD IQBAL PRATAMA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 54',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '55',
    nisn: '93094410',
    password: 'muhammad123',
    name: 'MUHAMMAD JEPRI ISMAIL',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 55',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '56',
    nisn: '3089429315',
    password: 'muhammad123',
    name: 'MUHAMMAD NURBILAL',
    class: 'KELAS 11',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 56',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '57',
    nisn: '92851859',
    password: 'muhammad123',
    name: 'MUHAMMAD RAYHAN ARASYD',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 57',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '58',
    nisn: '3080114204',
    password: 'muhri123',
    name: 'MUHRI',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 58',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '59',
    nisn: '96168493',
    password: 'reyhan123',
    name: 'REYHAN RAHMAN',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 59',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '60',
    nisn: '3088420751',
    password: 'rifa123',
    name: 'RIFA AZZAHRA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 60',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '61',
    nisn: '82580741',
    password: 'salwa123',
    name: 'SALWA MEIDYNA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 61',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '62',
    nisn: '91164561',
    password: 'siti123',
    name: 'Siti Fadilla',
    class: 'KELAS 11',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 62',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '63',
    nisn: '3085321982',
    password: 'siti123',
    name: 'SITI NUR HOLIZAH INDAH',
    class: 'KELAS 11',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 63',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '64',
    nisn: '3087536347',
    password: 'siti123',
    name: 'SITI NURSHOBIHATI',
    class: 'KELAS 11',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 64',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '65',
    nisn: '97949430',
    password: 'siti123',
    name: 'SITI USNIA',
    class: 'KELAS 11',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 65',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '66',
    nisn: '86849376',
    password: 'syatir123',
    name: 'SYATIR RAMADHAN',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 66',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '67',
    nisn: '3095854174',
    password: 'ummah123',
    name: 'UMMAH HABIBAH',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 67',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '68',
    nisn: '87097068',
    password: 'wina123',
    name: 'WINA ANJANI',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 68',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '69',
    nisn: '77020983',
    password: 'yusup123',
    name: 'YUSUP MAULANA',
    class: 'KELAS 11',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 69',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '70',
    nisn: '68393555',
    password: 'ahmad123',
    name: 'Ahmad Jaenudin',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 70',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '71',
    nisn: '86958093',
    password: 'alfas123',
    name: 'ALFAS ALFAIZAN',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 71',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '72',
    nisn: '85291225',
    password: 'amelia123',
    name: 'AMELIA APRIANI',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 72',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '73',
    nisn: '3081469492',
    password: 'chelsea123',
    name: 'CHELSEA MAULIFIA',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 73',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '74',
    nisn: '83185983',
    password: 'dewi123',
    name: 'DEWI BUNGA INDAH LESTARI',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 74',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '75',
    nisn: '83237580',
    password: 'fahri123',
    name: 'FAHRI',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 75',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '76',
    nisn: '72808057',
    password: 'febriansyah123',
    name: 'FEBRIANSYAH',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 76',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '77',
    nisn: '72494711',
    password: 'hasbyi123',
    name: 'Hasbyi MaulanaSyach Sehan',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 77',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '78',
    nisn: '85837032',
    password: 'irma123',
    name: 'IRMA NAJWA PUTRI',
    class: 'KELAS 12',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 78',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '79',
    nisn: '82815511',
    password: 'karin123',
    name: 'KARIN KARMILA',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 79',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '80',
    nisn: '71162583',
    password: 'muh123',
    name: 'MUH REZA ALFARIZI',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 80',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '81',
    nisn: '77470310',
    password: 'muhamad123',
    name: 'MUHAMAD ADHA AINURIZAR',
    class: 'KELAS 12',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 81',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '82',
    nisn: '88807659',
    password: 'muhamad123',
    name: 'MUHAMAD IBNU ALGIPARI',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 82',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '83',
    nisn: '56926626',
    password: 'muhamad123',
    name: 'MUHAMAD IBRAHIM',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 83',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '84',
    nisn: '74983320',
    password: 'muhamad123',
    name: 'MUHAMAD ROMIYANSAH',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 84',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '85',
    nisn: '85148029',
    password: 'muhamad123',
    name: 'MUHAMAD SALMAN ALFARIZI',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 85',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '86',
    nisn: '64651693',
    password: 'muhamad123',
    name: 'MUHAMAD ZIDAN',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 86',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '87',
    nisn: '3085273727',
    password: 'muhammad123',
    name: 'MUHAMMAD JIBRAN EL-ZATSY',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 87',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '88',
    nisn: '74534678',
    password: 'muhammad123',
    name: 'MUHAMMAD RANGGA SAPUTRA',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 88',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '89',
    nisn: '73569958',
    password: 'perdiansyah123',
    name: 'PERDIANSYAH',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 89',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '90',
    nisn: '81159935',
    password: 'rizki123',
    name: 'RIZKI',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 90',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '91',
    nisn: '81302750',
    password: 'rizqi123',
    name: 'Rizqi Maulidin',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 91',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '92',
    nisn: '62194924',
    password: 'singgih123',
    name: 'SINGGIH SUBANGUN',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 92',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

  {
    id: '93',
    nisn: '76742201',
    password: 'siti123',
    name: 'SITI KHODIJAH',
    class: 'KELAS 12',
    gender: "P" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 93',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  },

 // ======================
// 1. DATA SISWA (RAW)
// ======================

  {
    id: '94',
    nisn: '77077381',
    password: 'wildan123',
    name: 'WILDAN HAFIS KUSUMA',
    class: 'KELAS 12',
    gender: "L" as const,
    birthDate: '2009-01-01',
    address: 'Bogor, Jawa Barat',
    phone: '08xxxxxxxxxx',
    parentName: 'Orang Tua 94',
    parentPhone: '08xxxxxxxxxx',
    createdAt: '2024-07-01'
  }

  // 👉 TARUH SEMUA SISWA LAIN DI SINI (tetap pakai createdAt)
];


// ======================
// 2. DATA GURU & ADMIN
// ======================


// DATA SIMULASI GURU SMA HANURA V2 (FIXED TIPE ID: STRING)
export const teachers = [
  {
    id: '1',
    nip: '198503142010011003',
    name: 'M. Taufik, S.Pd',
    mapel: ['Kimia', 'Fisika'],
    ttl: 'Bandung, 14 Maret 1985',
    email: 'm.taufik@hanura.sch.id',
    status: 'Guru Tetap'
  },
  {
    id: '2',
    nip: '198809202014022005',
    name: 'Siti Sobariah, S.Pd',
    mapel: ['Biologi', 'MTK Wajib', 'MTK Minat'],
    ttl: 'Garut, 20 September 1988',
    email: 'siti.sobariah@hanura.sch.id',
    status: 'Guru Tetap'
  },
  {
    id: '3',
    nip: '197912052006041002',
    name: 'Susanto, S.Pd',
    mapel: ['PKN'],
    ttl: 'Sumedang, 5 Desember 1979',
    email: 'susanto@hanura.sch.id',
    status: 'Guru Tetap'
  },
  {
    id: '4',
    nip: '198305222010011008',
    name: 'Yayan Fauzi, S.Pd',
    mapel: ['Bahasa Indonesia'],
    ttl: 'Tasikmalaya, 22 Mei 1983',
    email: 'yayan.fauzi@hanura.sch.id',
    status: 'Guru Tetap'
  },
  {
    id: '5',
    nip: '199207112019032012',
    name: 'Reshtu Yulia Andafani, S.Pd',
    mapel: ['Bahasa Inggris'],
    ttl: 'Bandung, 11 Juli 1992',
    email: 'reshtu.yulia@hanura.sch.id',
    status: 'Kontrak'
  },
  {
    id: '6',
    nip: '198704252015021004',
    name: 'Andri Sunaryawansyah, S.Pd',
    mapel: ['PJOK'],
    ttl: 'Subang, 25 April 1987',
    email: 'andri.s@hanura.sch.id',
    status: 'Guru Tetap'
  },
  {
    id: '7',
    nip: '199010302018012007',
    name: 'Asti Setyawati, S.Pd',
    mapel: ['Geografi'],
    ttl: 'Bogor, 30 Oktober 1990',
    email: 'asti.setyawati@hanura.sch.id',
    status: 'Kontrak'
  },
  {
    id: '8',
    nip: '197601152003121001',
    name: 'Sismanto, S.M',
    mapel: ['PAI', 'TIK', 'Sejarah'],
    ttl: 'Cirebon, 15 Januari 1976',
    email: 'sismanto@hanura.sch.id',
    status: 'Guru Tetap'
  },
  {
    id: '9',
    nip: '199108082020082015',
    name: 'Tia Astuti, S.Pd',
    mapel: ['PKWU', 'B.Sunda'],
    ttl: 'Cianjur, 8 Agustus 1991',
    email: 'tia.astuti@hanura.sch.id',
    status: 'Kontrak'
  },
  {
    id: '10',
    nip: '198606182012041003',
    name: 'Rizal Fauzi, S.Pd',
    mapel: ['Ekonomi'],
    ttl: 'Sukabumi, 18 Juni 1986',
    email: 'rizal.fauzi@hanura.sch.id',
    status: 'Guru Tetap'
  },
  {
    id: '11',
    nip: '199402282022032021',
    name: 'Arya Zhila, S.Pd',
    mapel: ['Seni Budaya / Umum'],
    ttl: 'Bandung, 28 Februari 1994',
    email: 'arya.zhila@hanura.sch.id',
    status: 'Kontrak'
  }
];

export const admins: Admin[] = [
  { 
    id: '1', 
    username: 'kepsek', 
    password: 'aden123',
    name: 'M. Aden Jamalulael.S.Pd', 
    role: 'principal', 
    email: 'adenjamalulael15@gmail.com', 
    phone: '089637837609', 
    createdAt: '2026-06-01' 
  },
  { 
    id: '2', 
    username: 'staf1', 
    password: 'fina123',
    name: 'Luthfinaaryani.SM', 
    role: 'staff', 
    email: 'luthfinaaryani87@gmail.com', 
    phone: '085885697786', 
    createdAt: '2026-06-01' 
  },
  { 
    id: '3', 
    username: 'staf2', 
    password: 'mitun123',
    name: 'Miftahudin', 
    role: 'staff', 
    email: 'mitunganteng12@gmail.com', 
    phone: '0895398677900', 
    createdAt: '2026-06-01' 
  }
];


// ======================
// 3. DATA LAINNYA
// ======================

export const attendances: Attendance[] = [];
export const tasks: Task[] = [];
export const leaveRequests: LeaveRequest[] = [];
export const announcements: Announcement[] = [];
export const news: News[] = [];
export const schedules: Schedule[] = [];


// ======================
// 4. HELPER FUNCTIONS
// ======================

export const getStudentByNisn = (nisn: string) =>
  students.find((s: any) => s.nisn === nisn);

export const getStudentById = (id: string) =>
  students.find((s: any) => s.id === id);

// FUNGSI SIMULASI UNTUK MENYEMBUHKAN BUILD ERROR DASHBOARD GURU

export function getScheduleByTeacher(teacherName: string) {
  // Mengembalikan jadwal kosong/simulasi sementara agar build tidak error
  console.log("Mengambil jadwal untuk guru:", teacherName);
  return [
    { id: 'j-1', day: 'Senin', time: '07:30 - 09:00', subject: 'Kelas Utama', class: 'KELAS 12' },
    { id: 'j-2', day: 'Rabu', time: '09:30 - 11:00', subject: 'Kelas Tambahan', class: 'KELAS 11' }
  ];
}

export function getTasksByTeacher(teacherName: string) {
  // Mengembalikan data tugas simulasi sementara
  console.log("Mengambil tugas dari guru:", teacherName);
  return [
    { id: 't-1', title: 'Tugas Bab 1', class: 'KELAS 12', deadline: 'Besok', status: 'Aktif' }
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


// ======================
// 5. FIX SUPABASE FIELD
// ======================

export const studentsFixed = students.map((s) => ({
  ...s,
  created_at: s.createdAt
}));