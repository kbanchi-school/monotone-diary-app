import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Header from './Header';

interface DiaryEntryScreenProps {
  date: Date;
  onSave: () => void;
  onBack: () => void;
}

const DiaryEntryScreen: React.FC<DiaryEntryScreenProps> = ({ date, onSave, onBack }) => {
  const [content, setContent] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const { getDiary, saveDiary } = useAuth();
  
  const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

  useEffect(() => {
    const fetchDiary = async () => {
      setIsLoading(true);
      const existingContent = await getDiary(dateString);
      if (existingContent) {
        setContent(existingContent);
      } else {
        setContent('');
      }
      setIsLoading(false);
    };
    fetchDiary();
  }, [dateString, getDiary]);

  const handleSave = useCallback(async () => {
    await saveDiary(dateString, content);
    onSave();
  }, [dateString, content, saveDiary, onSave]);

  const formattedDate = new Intl.DateTimeFormat('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(date);

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg space-y-4 w-full">
      <Header title="日記を書く" onBack={onBack}>
        <button 
          onClick={handleSave}
          className="px-4 py-2 bg-teal-600 text-white text-sm font-semibold rounded-xl hover:bg-teal-500 active:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 transition-colors"
        >
          保存
        </button>
      </Header>
      <div className="text-center text-slate-600 font-medium">{formattedDate}</div>
      {isLoading ? (
        <div className="w-full h-96 bg-sky-100 rounded-lg animate-pulse"></div>
      ) : (
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="今日の出来事は...？"
          className="w-full h-96 p-4 bg-sky-50 border border-sky-200 rounded-lg focus:ring-2 focus:ring-teal-400 focus:outline-none transition resize-none leading-relaxed text-slate-900"
        />
      )}
    </div>
  );
};

export default DiaryEntryScreen;