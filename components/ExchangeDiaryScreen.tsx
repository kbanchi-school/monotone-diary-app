
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import Header from './Header';

interface ExchangeDiaryScreenProps {
  friend: User;
  onBack: () => void;
}

const ExchangeDiaryScreen: React.FC<ExchangeDiaryScreenProps> = ({ friend, onBack }) => {
  const { user, saveExchangeDiary, saveDiary, blockUser } = useAuth();
  const [content, setContent] = useState('');
  const [message, setMessage] = useState('');
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);

  // Get only the exchange diaries with this friend
  const diaryEntries = user?.exchangeDiaries?.[friend.username] || [];
  
  // Filter for the friend's messages (Received Mail)
  const receivedEntries = diaryEntries.filter(entry => entry.sender === friend.username);
  // Get the very last received message to display (simulating "No History" list, just the letter)
  const latestReceived = receivedEntries.length > 0 ? receivedEntries[receivedEntries.length - 1] : null;

  const handleSend = async () => {
    if (content.trim() && user) {
      try {
        await saveExchangeDiary(friend.username, content);
        setContent('');
        setMessage('日記を送りました');
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('送信に失敗しました');
      }
    }
  };

  const handleSaveToMyDiary = async () => {
    if (content.trim() && user) {
      const today = new Date();
      const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
      try {
        await saveDiary(dateString, content);
        setMessage('自分の日記に保存しました');
        setTimeout(() => setMessage(''), 3000);
      } catch (error) {
        setMessage('保存に失敗しました');
      }
    }
  };

  const handleSaveReceivedToDiary = async () => {
    if (latestReceived && user) {
        const today = new Date();
        const dateString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
        const textToSave = `【${friend.username}からの手紙】\n${latestReceived.content}`;
        try {
            await saveDiary(dateString, textToSave);
            setMessage('手紙を日記に保存しました');
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
             setMessage('保存に失敗しました');
        }
    }
  };

  const handleBlock = async () => {
    try {
        await blockUser(friend.username);
        onBack(); // Go back to friends list (or home)
    } catch (error) {
        setMessage('ブロックに失敗しました');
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

  if (showBlockConfirm) {
      return (
        <div className="p-6 bg-white rounded-2xl shadow-lg flex flex-col items-center justify-center space-y-6 h-[400px]">
            <h3 className="text-xl font-bold text-slate-800">確認</h3>
            <p className="text-slate-600 text-center">
                本当に {friend.username} さんをブロックしますか？<br/>
                友達リストから削除され、やり取りができなくなります。
            </p>
            <div className="flex space-x-4 w-full">
                <button
                    onClick={() => setShowBlockConfirm(false)}
                    className="flex-1 py-3 bg-sky-100 text-slate-700 font-semibold rounded-xl hover:bg-sky-200"
                >
                    キャンセル
                </button>
                <button
                    onClick={handleBlock}
                    className="flex-1 py-3 bg-red-500 text-white font-semibold rounded-xl hover:bg-red-600"
                >
                    ブロックする
                </button>
            </div>
        </div>
      );
  }

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg flex flex-col min-h-[80vh] max-h-[800px] overflow-y-auto relative">
      <Header title={`${friend.username}へ送る`} onBack={onBack}>
          <button 
            onClick={() => setShowBlockConfirm(true)}
            className="text-xs text-red-400 hover:text-red-600 font-medium px-2 py-1 rounded border border-red-200 hover:border-red-400 transition-colors"
          >
              ブロック
          </button>
      </Header>
      
      <div className="flex-1 space-y-6 mt-2">
        {/* Received Letter Section - Only show the latest */}
        {latestReceived && (
            <div className="space-y-2 animate-fade-in">
                <div className="flex justify-between items-end px-1">
                    <p className="text-sm font-medium text-slate-500">届いた手紙 ({formatDate(latestReceived.timestamp)})</p>
                    <button 
                        onClick={handleSaveReceivedToDiary}
                        className="text-xs text-teal-600 hover:text-teal-800 font-semibold underline"
                    >
                        この手紙を日記に保存
                    </button>
                </div>
                <div className="p-6 bg-sky-50 border border-sky-100 rounded-xl relative">
                    <div className="absolute top-4 right-4 text-2xl">
                        {friend.profile.icon}
                    </div>
                    <p className="text-slate-800 leading-loose whitespace-pre-wrap font-sans text-lg">
                        {latestReceived.content}
                    </p>
                    <div className="mt-4 text-right text-sm text-slate-400">
                        From {friend.username}
                    </div>
                </div>
            </div>
        )}

        {/* Compose Section */}
        <div className="space-y-2">
            <p className="text-sm font-medium text-slate-500 pl-1">手紙を書く</p>
            <div className="relative">
                <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={`${friend.username}さんへ、今日あったことを話してみませんか？`}
                className="w-full p-6 bg-white border-2 border-sky-100 rounded-xl focus:border-teal-400 focus:ring-0 focus:outline-none transition resize-none text-slate-800 leading-loose text-lg min-h-[300px]"
                />
                <div className="absolute top-4 right-4 text-2xl opacity-50 pointer-events-none">
                    {user.profile.icon}
                </div>
            </div>
        </div>
      </div>

      {message && <p className="text-center text-teal-600 font-medium py-2 animate-bounce">{message}</p>}

      <div className="mt-6 flex flex-col gap-3">
        <button
          onClick={handleSend}
          disabled={!content.trim()}
          className="w-full py-4 bg-teal-600 text-white font-bold rounded-xl hover:bg-teal-500 disabled:bg-slate-300 disabled:cursor-not-allowed transition-colors shadow-md"
        >
          手紙を送る
        </button>
        <button
          onClick={handleSaveToMyDiary}
          disabled={!content.trim()}
          className="w-full py-3 bg-sky-100 text-teal-800 font-semibold rounded-xl hover:bg-sky-200 disabled:bg-slate-100 disabled:text-slate-400 transition-colors"
        >
          自分の日記に保存する
        </button>
      </div>
    </div>
  );
};

export default ExchangeDiaryScreen;
