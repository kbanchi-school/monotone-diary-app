import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import Header from './Header';

interface ExchangeDiaryScreenProps {
  friend: User;
  onBack: () => void;
}

const ExchangeDiaryScreen: React.FC<ExchangeDiaryScreenProps> = ({ friend, onBack }) => {
  const { user, saveExchangeDiary } = useAuth();
  const [content, setContent] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const diaryEntries = user?.exchangeDiaries?.[friend.username] || [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [diaryEntries]);

  const handleSend = async () => {
    if (content.trim() && user) {
      await saveExchangeDiary(friend.username, content);
      setContent('');
    }
  };
  
  const formatDate = (timestamp: number) => {
    return new Intl.DateTimeFormat('ja-JP', {
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(timestamp));
  };

  if (!user) return null;

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg flex flex-col h-[80vh] max-h-[700px]">
      <Header title={`${friend.username}との日記`} onBack={onBack} />
      
      <div className="flex-1 overflow-y-auto my-4 space-y-4 pr-2">
        {diaryEntries.map((entry, index) => {
          const isMe = entry.sender === user.username;
          return (
            <div key={index} className="p-4 bg-sky-50 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 text-xl rounded-full flex items-center justify-center bg-sky-200 shrink-0">
                  {isMe ? user.profile.icon : friend.profile.icon}
                </div>
                <div>
                  <p className="font-semibold text-slate-800">{entry.sender}</p>
                  <p className="text-xs text-slate-500">{formatDate(entry.timestamp)}</p>
                </div>
              </div>
              <div className="mt-3">
                <p className="text-sm text-slate-900 leading-relaxed" style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                  {entry.content}
                </p>
              </div>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div className="mt-auto flex flex-col space-y-2">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="日記を書く..."
          className="w-full p-3 bg-sky-100 border border-sky-200 rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none transition resize-none text-slate-900 leading-relaxed"
          rows={5}
        />
        <button
          onClick={handleSend}
          disabled={!content.trim()}
          className="w-full px-4 py-3 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-500 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors"
        >
          この内容で送る
        </button>
      </div>
    </div>
  );
};

export default ExchangeDiaryScreen;
