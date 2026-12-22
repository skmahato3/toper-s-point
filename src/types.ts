export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface AuthUser {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  mustChangePassword?: boolean;
  linkedStudentId?: string;
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Computer Courses'
    | 'Government Exams'
    | 'School Courses'
    | 'Skill Development'
    | 'Programming'
    | 'AI'
    | 'Digital Marketing';
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  mode: 'Hybrid' | 'Live Online' | 'Offline Campus';
  duration: string;
  trainer: string;
  trainerRole: string;
  rating: number;
  studentsCount: number;
  fees: number;
  originalFees: number;
  batchStart: string;
  image: string;
  summary: string;
  syllabus: { module: string; topics: string[] }[];
  outcomes: string[];
  faqs: { q: string; a: string }[];
  featured?: boolean;
}

export interface FacultyMember {
  id: string;
  name: string;
  role: string;
  department: string;
  qualification: string;
  experience: string;
  specialization: string;
  achievements: string[];
  image?: string;
  initials: string;
  linkedin: string;
  facebook: string;
  instagram: string;
}

export interface ResultRecord {
  id: string;
  rollNumber: string;
  studentName: string;
  courseTitle: string;
  examName: string;
  session: string;
  subjects: { name: string; maxMarks: number; obtained: number; grade: string }[];
  totalObtained: number;
  totalMax: number;
  percentage: number;
  grade: string;
  rank: number;
  status: 'Distinction' | 'First Division' | 'Qualified';
  publishedDate: string;
}

export interface CertificateRecord {
  id: string;
  certificateNumber: string;
  studentName: string;
  courseTitle: string;
  issueDate: string;
  grade: string;
  duration: string;
  verified: boolean;
  issuer: string;
}

export interface EventRecord {
  id: string;
  title: string;
  category: 'Seminar' | 'Competition' | 'Admission Open' | 'Workshop';
  date: string;
  time: string;
  venue: string;
  seatsLeft: number;
  description: string;
  image?: string;
  registrations: number;
}

export interface TestimonialRecord {
  id: string;
  name: string;
  role: string;
  category: 'Student' | 'Parent' | 'Video' | 'Google';
  rating: number;
  course: string;
  outcome: string;
  quote: string;
  date: string;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  category:
    | 'Career'
    | 'Technology'
    | 'Government Exams'
    | 'Computer Courses'
    | 'AI'
    | 'Programming';
  author: string;
  date: string;
  readTime: string;
  excerpt: string;
  content: string[];
  image?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category:
    | 'Campus'
    | 'Lab'
    | 'Classroom'
    | 'Seminar'
    | 'Events'
    | 'Workshops'
    | 'Annual Function'
    | 'Industrial Visit';
  caption: string;
  image: string;
  date: string;
}

export interface NoticeRecord {
  id: string;
  title: string;
  audience: 'All' | 'Students' | 'Teachers' | 'Parents';
  date: string;
  body: string;
  priority: 'Important' | 'Regular';
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  course: string;
  score: number;
  accuracy: number;
  date: string;
}

export interface InstituteSettings {
  instituteName: string;
  tagline: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  academicSession: string;
  scholarshipBanner: string;
}

export interface BootstrapPayload {
  courses: Course[];
  faculty: FacultyMember[];
  events: EventRecord[];
  testimonials: TestimonialRecord[];
  blog: BlogPost[];
  gallery: GalleryItem[];
  notices: NoticeRecord[];
  leaderboard: LeaderboardEntry[];
  settings: InstituteSettings;
  stats: {
    students: number;
    successRate: number;
    selections: number;
    faculty: number;
    years: number;
    rating: number;
  };
}
