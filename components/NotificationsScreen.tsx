import React, { useEffect } from 'react';
import Header from './Header';
import { useAuth } from '../contexts/AuthContext';
import { BellIcon } from './icons';
import { Notification } from '../types';

const NotificationsScreen: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { user, markNotificationsAsRead, getAllUsers } = useAuth();

  useEffect(() => {
    markNotificationsAsRead();
  }, [markNotificationsAsRead]);

  const allUsers = getAllUsers();

  const getSenderIcon = (username: string): string => {
    const sender = allUsers.find(u => u.username === username);
    return sender?.profile.icon || '👤';
  }

  const sortedNotifications = user?.notifications?.slice().reverse() || [];

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg space-y-4 flex flex-col h-[80vh] max-h-[700px]">
      <Header title="お知らせ" onBack={onBack} />
      
      {sortedNotifications.length > 0 ? (
        <div className="flex-1 overflow-y-auto -mx-6 px-2">
          <ul className="divide-y divide-sky-100">
            {sortedNotifications.map((notification: Notification) => (
              <li key={notification.id} className="p-4 flex items-start space-x-4 hover:bg-sky-50 transition-colors rounded-lg">
                <div className="w-10 h-10 text-2xl rounded-full flex items-center justify-center bg-sky-200 shrink-0">
                  {getSenderIcon(notification.from)}
                </div>
                <div className="flex-1">
                  <p className="text-slate-800 text-sm">{notification.message}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Intl.DateTimeFormat('ja-JP', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    }).format(new Date(notification.timestamp))}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="flex-1 flex flex-col justify-center items-center text-center space-y-6">
          <div className="text-slate-400">
            <BellIcon />
          </div>
          <div>
            <p className="font-semibold text-slate-700">新しいお知らせはありません</p>
            <p className="text-slate-600 mt-2 text-sm">友達から日記が届くと、ここに表示されます。</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationsScreen;