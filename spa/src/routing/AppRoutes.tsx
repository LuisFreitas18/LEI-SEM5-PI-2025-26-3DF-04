import { Routes, Route } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import HomePage from '@/pages/HomePage';
import VesselsPage from '@/pages/VesselsPage';
import DocksPage from '@/pages/DocksPage';
import StorageAreasPage from '@/pages/StorageAreasPage';
import QualificationsPage from '@/pages/QualificationsPage';
import NotFoundPage from '@/pages/NotFoundPage';
import { LoginPage } from '@/components/LoginPage';

/**
 * Application Routes
 * Centralized routing configuration using React Router v6
 */
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public route - Login */}
      <Route path="/login" element={<LoginPage />} />
      
      {/* All routes public for now - manual login via button */}
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="vessels" element={<VesselsPage />} />
        <Route path="docks" element={<DocksPage />} />
        <Route path="storage-areas" element={<StorageAreasPage />} />
        <Route path="qualifications" element={<QualificationsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
