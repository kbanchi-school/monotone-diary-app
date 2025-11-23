
import React, { useState, useCallback } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import AuthScreen from './components/AuthScreen';
import HomeScreen from './components/HomeScreen';
import CalendarScreen from './components/CalendarScreen';
import DiaryEntryScreen from './components/DiaryEntryScreen';
import ProfileScreen from './components/ProfileScreen';
import FriendsScreen from './components/FriendsScreen';
import NotificationsScreen from './components/NotificationsScreen';
import ExchangeDiaryScreen from './components/ExchangeDiaryScreen';
import OnboardingScreen from './components/OnboardingScreen';
import { Page, User } from './types';

const AppContent: React.FC = () => {
  const { user, loading, hasSeenOnboarding, completeOnboarding } = useAuth();
  const [pageHistory, setPageHistory] = useState<Page[]>([Page.Home]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedFriend, setSelectedFriend] = useState<User | null>(null);

  const currentPage = pageHistory[pageHistory.length - 1];

  const navigateTo = useCallback((page: Page) => {
    setPageHistory(prev => [...prev, page]);
  }, []);

  const goBack = useCallback(() => {
    if (pageHistory.length > 1) {
      setPageHistory(prev => prev.slice(0, -1));
    }
  }, [pageHistory.length]);

  const handleSelectDate = useCallback((date: Date) => {
    setSelectedDate(date);
    navigateTo(Page.DiaryEntry);
  }, [navigateTo]);
  
  const handleSelectFriend = useCallback((friend: User) => {
    setSelectedFriend(friend);
    navigateTo(Page.ExchangeDiary);
  }, [navigateTo]);

  const handleSaveDiary = useCallback(() => {
    goBack();
  }, [goBack]);

  if (loading) {
    return <div className="min-h-screen bg-sky-50 flex items-center justify-center"><div className="w-8 h-8 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div></div>;
  }

  // Show Onboarding if user hasn't seen it
  if (!hasSeenOnboarding) {
    return <OnboardingScreen onComplete={completeOnboarding} />;
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <div className="min-h-screen bg-sky-50 flex items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md mx-auto">
        {currentPage === Page.Home && <HomeScreen onNavigate={navigateTo} />}
        {currentPage === Page.Calendar && <CalendarScreen onSelectDate={handleSelectDate} onBack={goBack} />}
        {currentPage === Page.DiaryEntry && selectedDate && (
          <DiaryEntryScreen date={selectedDate} onSave={handleSaveDiary} onBack={goBack} />
        )}
        {currentPage === Page.Profile && <ProfileScreen onBack={goBack} />}
        {currentPage === Page.Friends && <FriendsScreen onBack={goBack} onSelectFriend={handleSelectFriend} />}
        {currentPage === Page.Notifications && <NotificationsScreen onBack={goBack} />}
        {currentPage === Page.ExchangeDiary && selectedFriend && (
          <ExchangeDiaryScreen friend={selectedFriend} onBack={goBack} />
        )}
      </div>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
};

export default App;
