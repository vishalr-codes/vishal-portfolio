import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import { PageLoader } from './components/UI'
import { ToastProvider } from './context/ToastContext'
import './App.css'

const AboutPage = lazy(() => import('./pages/AboutPage'))
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'))
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'))
const CertificatesPage = lazy(() => import('./pages/CertificatesPage'))
const SkillsPage = lazy(() => import('./pages/SkillsPage'))
const ExperiencePage = lazy(() => import('./pages/ExperiencePage'))
const JourneyPage = lazy(() => import('./pages/JourneyPage'))
const AchievementsPage = lazy(() => import('./pages/AchievementsPage'))
const LabPage = lazy(() => import('./pages/LabPage'))
const ContactPage = lazy(() => import('./pages/ContactPage'))
const AdminPage = lazy(() => import('./pages/AdminPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Layout>
          <Suspense fallback={<PageLoader label="Loading page" />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/projects" element={<ProjectsPage />} />
              <Route path="/projects/:slug" element={<ProjectDetailPage />} />
              <Route path="/certificates" element={<CertificatesPage />} />
              <Route path="/skills" element={<SkillsPage />} />
              <Route path="/experience" element={<ExperiencePage />} />
              <Route path="/journey" element={<JourneyPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/lab" element={<LabPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </ToastProvider>
  )
}

export default App
