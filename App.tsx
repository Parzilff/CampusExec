import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/ui/Navbar';
import HomePage from './pages/HomePage';
import Marketplace from './pages/Marketplace';
import StudentDashboard from './pages/StudentDashboard';
import ClientGigPanel from './pages/ClientGigPanel';
import ClientGigManager from './pages/ClientGigManager';
import TertiaryDashboard from './pages/TertiaryDashboard';
import StudentLounge from './pages/StudentLounge';
import StudentDirectory from './pages/StudentDirectory';
import { Shield, Loader2, Lock } from 'lucide-react';

type AppPage =
  | 'marketplace'
  | 'dashboard'
  | 'post-gig'
  | 'manage-gigs'
  | 'market-pricing'
  | 'client-settings'
  | 'tertiary-dashboard'
  | 'student-lounge'
  | 'student-directory';

function AccessDenied({ message }: { message: string }) {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
      <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-center">
        <Lock className="w-8 h-8 text-red-400" />
      </div>
      <div className="text-center">
        <h2 className="text-white text-xl font-bold mb-2">Access Denied</h2>
        <p className="text-white/40 text-sm">{message}</p>
      </div>
    </div>
  );
}

function AppContent() {
  const { session, profile, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<AppPage | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#121212] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#00FF87] flex items-center justify-center">
            <Shield className="w-6 h-6 text-[#121212]" />
          </div>
          <Loader2 className="w-6 h-6 text-[#00FF87] animate-spin" />
          <p className="text-white/30 text-sm font-mono">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (!session || !profile) {
    return <HomePage />;
  }

  const isStudent = profile.role === 'student';
  const isClient = profile.role === 'client';
  const isTertiaryAdmin = profile.role === 'tertiary_admin';

  const defaultPage: AppPage = isTertiaryAdmin
    ? 'tertiary-dashboard'
    : isStudent
      ? 'marketplace'
      : 'post-gig';

  const activePage: AppPage = currentPage ?? defaultPage;

  function navigate(page: string) {
    setCurrentPage(page as AppPage);
  }

  function renderPage() {
    switch (activePage) {
      case 'tertiary-dashboard':
        if (!isTertiaryAdmin) return <AccessDenied message="The Tertiary Dashboard is restricted to institutional administrators." />;
        return <TertiaryDashboard />;

      case 'marketplace':
        return <Marketplace />;

      case 'dashboard':
        if (isClient || isTertiaryAdmin) return <AccessDenied message="The student wallet is only accessible to student accounts." />;
        return <StudentDashboard />;

      case 'student-lounge':
        return <StudentLounge />;

      case 'student-directory':
        return <StudentDirectory onNavigate={navigate} />;

      case 'post-gig':
        if (isStudent || isTertiaryAdmin) return <AccessDenied message="Gig posting is only available to registered business clients." />;
        return <ClientGigPanel />;

      case 'manage-gigs':
        if (isStudent || isTertiaryAdmin) return <AccessDenied message="Gig management is only available to registered business clients." />;
        return <ClientGigManager />;

      case 'market-pricing':
        if (isStudent || isTertiaryAdmin) return <AccessDenied message="This route is for client accounts only." />;
        return <Marketplace viewerMode />;

      case 'client-settings':
        if (isStudent || isTertiaryAdmin) return <AccessDenied message="Client settings are only accessible to business accounts." />;
        return (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 px-4">
            <div className="w-16 h-16 rounded-2xl bg-[#DFFF00]/10 border border-[#DFFF00]/30 flex items-center justify-center">
              <Shield className="w-8 h-8 text-[#DFFF00]" />
            </div>
            <div className="text-center">
              <h2 className="text-white text-xl font-bold mb-2">Client Settings</h2>
              <p className="text-white/40 text-sm">Business: <span className="text-white">{profile.business_name}</span></p>
              <p className="text-white/40 text-sm mt-1">Email: <span className="text-white">{profile.email}</span></p>
            </div>
          </div>
        );

      default:
        return null;
    }
  }

  return (
    <div className="min-h-screen bg-[#121212]">
      <Navbar currentPage={activePage} onNavigate={navigate} />
      {renderPage()}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
