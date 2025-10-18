import React, { useState, useEffect } from 'react';
import { getUserProfile, saveUserProfile, clearUserProfile, translations } from './services/firebase';
import type { UserProfile } from './types';
import AuthForm from './components/AuthForm';
import ReceiptManager from './components/ReceiptManager';
import { LanguageContext, Language } from './contexts';


const App: React.FC = () => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [language, setLanguage] = useState<Language>('pt');

  useEffect(() => {
    const profile = getUserProfile();
    if (profile) {
      setUserProfile(profile);
    }
    setIsLoading(false);
  }, []);

  const handleLogin = (profile: UserProfile) => {
    saveUserProfile(profile);
    setUserProfile(profile);
  };

  const handleLogout = () => {
    clearUserProfile();
    setUserProfile(null);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-2xl font-semibold text-gray-600">Loading...</div>
      </div>
    );
  }

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <div className="p-5 flex justify-center">
        {userProfile ? (
          <ReceiptManager userProfile={userProfile} onLogout={handleLogout} />
        ) : (
          <AuthForm onLogin={handleLogin} />
        )}
      </div>
    </LanguageContext.Provider>
  );
};

export default App;