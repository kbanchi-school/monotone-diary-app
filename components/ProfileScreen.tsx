import React, { useState, FormEvent, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Header from './Header';
import { UserProfile } from '../types';

const iconOptions = ['😊', '😎', '😂', '🥰', '🥳', '😴', '🤔', '🥺'];

const ProfileScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { user, updateProfile } = useAuth();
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

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg space-y-6">
      <Header title="プロフィール" onBack={onBack} />
      <form onSubmit={handleSave} className="space-y-6">
        <div className="text-center space-y-4">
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