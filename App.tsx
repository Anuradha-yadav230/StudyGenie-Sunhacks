import React, { useState } from 'react';
import HeroPage from './pages/HeroPage';
import LoginPage from './pages/LoginPage';
import MainPage from './pages/MainPage';

type AppState = 'hero' | 'login' | 'main';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>('hero');
  const [currentUser, setCurrentUser] = useState<string | null>(null);

  const handleGetStarted = () => {
    setAppState('login');
  };

  const handleLogin = (email: string) => {
    // In a real app, you'd authenticate here.
    // For this demo, we'll just use the email as the user ID.
    setCurrentUser(email);
    setAppState('main');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setAppState('hero');
  };

  const renderContent = () => {
    switch(appState) {
      case 'hero':
        return <HeroPage onGetStarted={handleGetStarted} />;
      case 'login':
        return <LoginPage onLogin={handleLogin} />;
      case 'main':
        if (!currentUser) {
            // Should not happen, but as a fallback
            return <LoginPage onLogin={handleLogin} />;
        }
        return <MainPage userEmail={currentUser} onLogout={handleLogout} />;
      default:
        return <HeroPage onGetStarted={handleGetStarted} />;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-zinc-950 text-slate-800 dark:text-slate-200">
      {renderContent()}
    </div>
  );
};

export default App;