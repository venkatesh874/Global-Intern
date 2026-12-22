import { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Layout from './components/layout/Layout';
import Hero from './features/hero/Hero';
import ProgramList from './features/programs/ProgramList';
import EligibilityForm from './features/eligibility/EligibilityForm';
import ShortlistSection from './features/shortlist/ShortlistSection';
import StoriesCarousel from './features/stories/StoriesCarousel';
import GuideSection from './features/guide/GuideSection';
import GlobeSection from './features/globe/GlobeSection';
import CompareBar from './features/compare/CompareBar';
import CompareModal from './features/compare/CompareModal';
import BackgroundEffects from './components/shared/BackgroundEffects';
import { useProgramStore } from './store/useProgramStore';

function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return null;
}

function DirectoryPage() {
  return (
    <div className="flex flex-col pb-24">
      <Hero />
      <ProgramList />
    </div>
  );
}

function SmartMatchPage() {
  return (
    <div className="pb-24">
      <EligibilityForm />
    </div>
  );
}

function ShortlistPage() {
  return (
    <div className="pb-24">
      <ShortlistSection />
    </div>
  );
}

function RoadmapPage() {
  return (
    <div className="flex flex-col gap-6 pb-24">
      <GuideSection />
      <GlobeSection />
      <StoriesCarousel />
    </div>
  );
}

function App() {
  const fetchPrograms = useProgramStore((s) => s.fetchPrograms);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <ScrollToHash />
        <BackgroundEffects />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<DirectoryPage />} />
            <Route path="smart-match" element={<SmartMatchPage />} />
            <Route path="shortlist" element={<ShortlistPage />} />
            <Route path="roadmap" element={<RoadmapPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
        <CompareBar />
        <CompareModal />
      </Router>
    </MotionConfig>
  );
}

export default App;
