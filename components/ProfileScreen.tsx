
import React, { useState, FormEvent, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Header from './Header';
import { UserProfile } from '../types';

const iconOptions = ['😊', '😎', '😂', '🥰', '🥳', '😴', '🤔', '🥺'];

const themeOptions = [
  { id: 'mocha', name: 'モカ（茶・桃）', color: '#8D6E63' },
  { id: 'soda', name: 'ソーダ（青・空）', color: '#0D9488' },
  { id: 'matcha', name: '抹茶（緑・白）', color: '#558B2F' },
];

const ProfileScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { user, updateProfile, updateTheme, currentTheme } = useAuth();
  const [profile, setProfile] = useState<UserProfile>(
    user?.profile || { icon: '😊', birthday: '', bio: '' }
  );
  const [message, setMessage] = useState('');

  const handleSave = useCallback(async (e: FormEvent) => {
    e.preventDefault();
    await updateProfile(profile);
    setMessage('プロフィールを保存しました！');
    setTimeout(() => setMessage(''), 2000);
  }, [profile, updateProfile]);

  const handleChange = (field: keyof UserProfile, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleThemeChange = async (themeId: string) => {
      await updateTheme(themeId);
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg space-y-6">
      <Header title="プロフィール" onBack={onBack} />
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Theme Selection */}
        <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600 block">テーマカラー</label>
            <div className="flex gap-2">
                {themeOptions.map((theme) => (
                    <button
                        key={theme.id}
                        type="button"
                        onClick={() => handleThemeChange(theme.id)}
                        className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all border-2 ${
                            currentTheme === theme.id 
                            ? 'border-teal-600 bg-sky-100 text-teal-800' 
                            : 'border-transparent bg-slate-100 text-slate-600'
                        }`}
                        style={{
                            borderColor: currentTheme === theme.id ? 'var(--color-primary)' : 'transparent',
                            color: currentTheme === theme.id ? 'var(--color-primary)' : undefined,
                            backgroundColor: currentTheme === theme.id ? 'var(--color-bg-sub)' : undefined
                        }}
                    >
                        <span className="inline-block w-3 h-3 rounded-full mr-2" style={{ backgroundColor: theme.color }}></span>
                        {theme.name}
                    </button>
                ))}
            </div>
        </div>

        <div className="text-center space-y-4 pt-2 border-t border-sky-100">
          <label className="text-sm font-medium text-slate-600 block">アイコン</label>
          <div className="flex justify-center flex-wrap gap-2">
            {iconOptions.map(icon => (
              <button
                key={icon}
                type="button"
                onClick={() => handleChange('icon', icon)}
                className={`w-14 h-14 text-3xl rounded-full flex items-center justify-center transition-all ${
                  profile.icon === icon ? 'bg-sky-200 ring-2 ring-teal-400' : 'bg-sky-100 hover:bg-sky-200'
                }`}
              >
                {icon}
              </button>
            ))}
          </div>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600" htmlFor="username">
            ユーザー名
          </label>
          <input
            id="username"
            type="text"
            value={user?.username}
            disabled
            className="w-full px-4 py-3 bg-sky-200 border border-sky-200 rounded-xl cursor-not-allowed"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600" htmlFor="birthday">
            誕生日
          </label>
          <input
            id="birthday"
            type="date"
            value={profile.birthday}
            onChange={(e) => handleChange('birthday', e.target.value)}
            className="w-full px-4 py-3 bg-sky-100 border border-sky-200 rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none transition text-slate-900"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-600" htmlFor="bio">
            ひとこと
          </label>
          <textarea
            id="bio"
            value={profile.bio}
            onChange={(e) => handleChange('bio', e.target.value)}
            placeholder="はじめまして！"
            maxLength={100}
            className="w-full h-24 p-4 bg-sky-100 border border-sky-200 rounded-lg focus:ring-2 focus:ring-teal-400 focus:outline-none transition resize-none text-slate-900"
          />
        </div>

        {message && <p className="text-sm text-center text-green-500">{message}</p>}

        <button
          type="submit"
          className="w-full py-3 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-500 active:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 transition-colors"
        >
          保存する
        </button>
      </form>
    </div>
  );
};

export default ProfileScreen;