import React, { useState } from 'react';
import type { UserProfile } from '../types';
import { useTranslation } from '../contexts';

interface AuthFormProps {
    onLogin: (profile: UserProfile) => void;
}

const LanguageSwitcher: React.FC = () => {
  const { language, setLanguage } = useTranslation();

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => setLanguage('pt')}
        className={`px-2 py-1 text-xs rounded ${language === 'pt' ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700'}`}
      >
        PT
      </button>
      <button
        onClick={() => setLanguage('en')}
        className={`px-2 py-1 text-xs rounded ${language === 'en' ? 'bg-blue-600 text-white shadow-sm' : 'bg-gray-200 text-gray-700'}`}
      >
        EN
      </button>
    </div>
  );
};

const AuthForm: React.FC<AuthFormProps> = ({ onLogin }) => {
  const [sellerName, setSellerName] = useState('');
  const [sellerNif, setSellerNif] = useState('');
  const [sellerContact, setSellerContact] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { t } = useTranslation();

  const handleStartSession = () => {
    if (!sellerName || !sellerNif || !sellerContact) {
      setMessage(t('fillFieldsError'));
      return;
    }
    setIsLoading(true);
    
    onLogin({
      name: sellerName,
      nif: sellerNif,
      contact: sellerContact,
    });

    // No need to set loading to false as the component will unmount
  };


  return (
    <div className="w-full max-w-md bg-white p-6 rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-2">
          <div className="text-xl font-extrabold text-gray-800">X-TAY TECHNOLOGIE</div>
          <div className="text-sm text-gray-500">{t('miniReceipt')}</div>
        </div>
        <LanguageSwitcher />
      </div>
      <h1 className="text-2xl font-bold mb-4 text-gray-700">{t('enterYourDetails')}</h1>
      
      <div className="space-y-3">
        <div>
            <label className="block text-sm font-medium text-gray-500">{t('yourName')}</label>
            <input value={sellerName} onChange={(e) => setSellerName(e.target.value)} placeholder={t('yourNamePlaceholder')} className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-500">{t('yourNif')}</label>
            <input value={sellerNif} onChange={(e) => setSellerNif(e.target.value)} placeholder={t('yourNifPlaceholder')} className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm" />
        </div>
        <div>
            <label className="block text-sm font-medium text-gray-500">{t('yourContact')}</label>
            <input value={sellerContact} onChange={(e) => setSellerContact(e.target.value)} placeholder={t('yourContactPlaceholder')} className="mt-1 w-full p-2 border border-gray-300 rounded-md shadow-sm" />
        </div>
      </div>

      <div className="flex gap-2 mt-4">
        <button onClick={handleStartSession} disabled={isLoading} className="w-full py-2 px-4 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-300">{t('startSession')}</button>
      </div>

      {message && <div className="mt-3 text-sm text-red-600">{message}</div>}
      <div className="mt-3 text-xs text-gray-500">{t('noteBrowser')}</div>
    </div>
  );
};

export default AuthForm;