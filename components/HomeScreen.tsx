import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Page } from '../types';
import { UserIcon, UsersIcon, BellIcon } from './icons';

interface HomeScreenProps {
  onNavigate: (page: Page) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const hasUnreadNotifications = user?.notifications?.some(n => !n.read);

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg text-center space-y-6 animate-fade-in">
      <header className="flex justify-between items-center">
        <div className="text-left">
          <p className="text-sm text-slate-500">こんにちは</p>
          <h1 className="text-xl font-bold text-slate-800">{user?.username}さん</h1>
        </div>
        <div className="flex items-center space-x-2">
           <button
            onClick={() => onNavigate(Page.Notifications)}
            className="relative p-2 rounded-full hover:bg-sky-100 text-slate-500 transition-colors"
            aria-label="通知"
          >
            <BellIcon />
            {hasUnreadNotifications && (
              <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-red-500 ring-2 ring-white"></span>
            )}
          </button>
          <button
            onClick={logout}
            className="text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
          >
            ログアウト
          </button>
        </div>
      </header>
      
      <p className="text-slate-600">今日はどんな一日でしたか？</p>
      
      <div className="space-y-4">
        <button
          onClick={() => onNavigate(Page.Calendar)}
          className="w-full py-4 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-500 active:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 transition-colors text-lg"
        >
          日記を書く
        </button>
        <button
          onClick={() => onNavigate(Page.Friends)}
          className="w-full py-4 bg-sky-200 text-teal-800 font-semibold rounded-xl hover:bg-sky-300 active:bg-sky-400 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 transition-colors"
        >
          友達と日記
        </button>
      </div>

      <footer className="pt-4 border-t border-sky-200">
        <button
          onClick={() => onNavigate(Page.Profile)}
          className="flex items-center justify-center w-full text-slate-600 hover:text-slate-800 transition-colors"
        >
          <UserIcon />
          <span className="ml-2 font-semibold">プロフィール設定</span>
        </button>
      </footer>
    </div>
  );
};

export default HomeScreen;