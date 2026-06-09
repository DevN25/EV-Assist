import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuthStore } from '../stores/useAuthStore';
import { usePreferenceStore } from '../stores/usePreferenceStore';

// UI Infrastructure
import GlobalModal from '../components/common/GlobalModal';
import ToastContainer from '../components/feedback/ToastContainer';
import GlobalLoader from '../components/feedback/GlobalLoader';

// Layouts (Placeholders to be built later)
import ProtectedRoute from './ProtectedRoute';
import PublicRoute from './PublicRoute';
import MainLayout from '../layouts/MainLayout';

// Pages
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import RegisterPage from '../pages/RegisterPage';
import DashboardPage from '../pages/DashboardPage';
import TripPlannerPage from '../pages/TripPlannerPage';
import RouteResultsPage from '../pages/RouteResultsPage';
import VehiclePage from '../pages/VehiclePage';
import TourismPage from '../pages/TourismPage';
import AnalyticsPage from '../pages/AnalyticsPage';
import ProfilePage from '../pages/ProfilePage';
import PreferencesPage from '../pages/PreferencesPage';
import UIShowcasePage from '../pages/UIShowcasePage';

const AppRouter = () => {
  const { checkSession, isAuthenticated } = useAuthStore();
  const { loadPreferences } = usePreferenceStore();

  // Run auto-login check on mount
  useEffect(() => {
    checkSession();
  }, [checkSession]);

  // If session is validated, hydrate preferences globally
  useEffect(() => {
    if (isAuthenticated) {
      loadPreferences();
    }
  }, [isAuthenticated, loadPreferences]);

  return (
    <BrowserRouter>
      {/* Global UI Infrastructure */}
      <GlobalLoader />
      <ToastContainer />
      <GlobalModal />

      <Routes>
        {/* Unauthenticated Routes */}
        <Route element={<PublicRoute />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Authenticated Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          
          <Route path="/trips">
            <Route path="plan" element={<TripPlannerPage />} />
            <Route path="results" element={<RouteResultsPage />} />
          </Route>

          <Route path="/vehicles" element={<VehiclePage />} />
          <Route path="/tourism" element={<TourismPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          
          <Route path="/profile">
            <Route index element={<ProfilePage />} />
            <Route path="preferences" element={<PreferencesPage />} />
          </Route>

        </Route>

        {/* Development Routes */}
        <Route path="/showcase" element={<UIShowcasePage />} />

        {/* Catch-All */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
