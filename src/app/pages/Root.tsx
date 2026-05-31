import { Outlet, useNavigate, useLocation } from 'react-router';
import { useEffect } from 'react';
import { AppProvider, useApp } from '../context/AppContext';
import { Navigation } from '../components/Navigation';

function RootContent() {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (!currentUser && location.pathname !== '/') {
      navigate('/');
    } else if (currentUser && location.pathname === '/') {
      navigate('/dashboard');
    }
  }, [currentUser, location.pathname, navigate]);

  return (
    <div className="min-h-screen bg-white">
      {currentUser && <Navigation />}
      <main className={currentUser ? 'ml-72' : ''}>
        <Outlet />
      </main>
    </div>
  );
}

export default function Root() {
  return (
    <AppProvider>
      <RootContent />
    </AppProvider>
  );
}
