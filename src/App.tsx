import { AppProvider, useApp } from './context/AppContext';
import { Layout } from './components/Layout';
import { FloatingWidgets } from './components/FloatingWidgets';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { CoursesPage } from './pages/CoursesPage';
import { FacultyPage } from './pages/FacultyPage';
import { AdmissionPage } from './pages/AdmissionPage';
import { CertificatesPage, ResultsPage } from './pages/ResultsCertificatesPage';
import {
  BlogPage,
  CommunityPage,
  DownloadsPage,
  EventsPage,
  FaqPage,
  GalleryPage,
  TestimonialsPage,
} from './pages/CommunityContentPages';
import {
  CareersPage,
  ContactPage,
  LegalPage,
  MockTestsPage,
  NotFoundPage,
} from './pages/CareersMockContactPages';
import { StudentDashboard } from './pages/StudentDashboard';
import { TeacherDashboard } from './pages/TeacherDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

function RouterView() {
  const { path } = useApp();
  const clean = path === '/' ? '/' : path.replace(/\/+$/, '');

  if (clean === '/') return <HomePage />;
  if (clean === '/about') return <AboutPage />;
  if (clean === '/courses') return <CoursesPage />;
  if (clean.startsWith('/courses/')) return <CoursesPage slug={clean.slice('/courses/'.length)} />;
  if (clean === '/faculty') return <FacultyPage />;
  if (clean === '/admission') return <AdmissionPage />;
  if (clean === '/results') return <ResultsPage />;
  if (clean === '/certificates') return <CertificatesPage />;
  if (clean === '/gallery') return <GalleryPage />;
  if (clean === '/events') return <EventsPage />;
  if (clean === '/testimonials') return <TestimonialsPage />;
  if (clean === '/blog') return <BlogPage />;
  if (clean === '/faq') return <FaqPage />;
  if (clean === '/downloads') return <DownloadsPage />;
  if (clean === '/community') return <CommunityPage />;
  if (clean === '/mock-tests') return <MockTestsPage />;
  if (clean === '/careers') return <CareersPage />;
  if (clean === '/contact') return <ContactPage />;
  if (clean === '/student') return <StudentDashboard mode="student" />;
  if (clean === '/parent') return <StudentDashboard mode="parent" />;
  if (clean === '/teacher') return <TeacherDashboard />;
  if (clean === '/admin') return <AdminDashboard />;
  if (clean === '/privacy') return <LegalPage kind="privacy" />;
  if (clean === '/terms') return <LegalPage kind="terms" />;
  if (clean === '/refund') return <LegalPage kind="refund" />;

  return <NotFoundPage />;
}

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <RouterView />
      </Layout>
      <FloatingWidgets />
    </AppProvider>
  );
}
