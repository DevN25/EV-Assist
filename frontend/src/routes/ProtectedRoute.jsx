import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/useAuthStore';
import MainLayout from '../layouts/MainLayout';

const ProtectedRoute = () => {
  const { isAuthenticated, isLoading } = useAuthStore();

  if (isLoading) {
    // Return a theme-aware generic loader
    return <div className="min-h-screen flex items-center justify-center bg-background text-primary">Loading Session...</div>;
  }

  // If not authenticated, kick to login page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Render the child routes inside the MainLayout
  return <MainLayout />;
};

export default ProtectedRoute;
