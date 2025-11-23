import React, { useState } from 'react';
import Header from './Header';
import { useAuth } from '../contexts/AuthContext';
import { User } from '../types';
import { UsersIcon, SearchIcon } from './icons';

interface FriendsScreenProps {
    onBack: () => void;
    onSelectFriend: (friend: User) => void;
}

type Tab = 'friends' | 'find';

const sampleUsers: User[] = [
  {
    username: 'Alex',
    passwordHash: 'dummy_hash',
    profile: { icon: '✈️', birthday: '1995-04-22', bio: '世界を旅するのが好きです！' },
    diaries: {},
    friends: [],
    blockedUsers: [],
    exchangeDiaries: {},
    notifications: [],
  },
  {
    username: 'Mika',
    passwordHash: 'dummy_hash',
    profile: { icon: '🎨', birthday: '1998-07-15', bio: '絵を描いたり、コーヒーを飲んだり。' },
    diaries: {},
    friends: [],
    blockedUsers: [],
    exchangeDiaries: {},
    notifications: [],
  },
  {
    username: 'Kenji',
    passwordHash: 'dummy_hash',
    profile: { icon: '🍔', birthday: '1992-11-30', bio: '美味しいものを探しています。' },
    diaries: {},
    friends: [],
    blockedUsers: [],
    exchangeDiaries: {},
    notifications: [],
  },
  {
    username: 'Yuki',
    passwordHash: 'dummy_hash',
    profile: { icon: '🎧', birthday: '2001-02-10', bio: '音楽がないと生きていけない。' },
    diaries: {},
    friends: [],
    blockedUsers: [],
    exchangeDiaries: {},
    notifications: [],
  },
];

const FriendsScreen: React.FC<FriendsScreenProps> = ({ onBack, onSelectFriend }) => {
  const { user, getAllUsers, addFriend, addSampleUser } = useAuth();
  const [activeTab, setActiveTab] = useState<Tab>('friends');

  if (!user) return null;

  const allUsers = getAllUsers();
  const friends = allUsers.filter(u => user.friends.includes(u.username));
  const usersToFind = sampleUsers.filter(u => u.username !== user.username && !user.friends.includes(u.username));

  const handleAddFriend = async (friend: User) => {
    try {
      await addSampleUser(friend);
      await addFriend(friend.username);
    } catch (error) {
      console.error("Failed to add friend", error);
    }
  };

  const TabButton: React.FC<{tab: Tab, label: string}> = ({ tab, label }) => (
    <button
        onClick={() => setActiveTab(tab)}
        className={`w-full py-3 text-sm font-semibold rounded-t-lg transition-colors ${
            activeTab === tab 
            ? 'border-b-2 border-teal-700 text-teal-800'
            : 'text-slate-500 hover:bg-sky-100'
        }`}
    >
        {label}
    </button>
  );

  return (
    <div className="p-6 bg-white rounded-2xl shadow-lg space-y-4 flex flex-col h-[80vh] max-h-[700px]">
      <Header title="友達" onBack={onBack} />
      
      <div className="flex border-b border-sky-200">
        <TabButton tab="friends" label="友達リスト" />
        <TabButton tab="find" label="探す" />
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'friends' && (
             friends.length > 0 ? (
                <ul className="space-y-3 pt-2">
                  {friends.map((friend) => (
                    <li key={friend.username}>
                      <button
                        onClick={() => onSelectFriend(friend)}
                        className="w-full flex items-center p-3 bg-sky-50 rounded-xl hover:bg-sky-100 transition-colors"
                      >
                        <div className="w-10 h-10 text-2xl rounded-full flex items-center justify-center bg-sky-200">
                          {friend.profile.icon}
                        </div>
                        <div className="ml-4 text-left">
                          <p className="font-semibold text-slate-800">{friend.username}</p>
                          <p className="text-sm text-slate-500">{friend.profile.bio || 'ひとこと未設定'}</p>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center space-y-6 py-8 h-full flex flex-col justify-center items-center">
                    <div className="flex justify-center text-slate-400">
                        <UsersIcon />
                    </div>
                    <div>
                        <p className="font-semibold text-slate-700">まだ友達がいません</p>
                        <p className="text-slate-600 mt-2 text-sm">「探す」タブから新しい友達を見つけてみましょう！</p>
                    </div>
                </div>
              )
        )}
        {activeTab === 'find' && (
            usersToFind.length > 0 ? (
                <div className="grid grid-cols-2 gap-4 pt-2">
                    {usersToFind.map(person => (
                        <div key={person.username} className="p-4 bg-sky-50 rounded-xl flex flex-col items-center text-center space-y-3">
                            <div className="w-16 h-16 text-4xl rounded-full flex items-center justify-center bg-sky-200">
                                {person.profile.icon}
                            </div>
                            <div className="w-full">
                                <p className="font-bold text-slate-800 truncate">{person.username}</p>
                                <p className="text-xs text-slate-500 h-8 line-clamp-2">{person.profile.bio || ' '}</p>
                            </div>
                            <button
                                onClick={() => handleAddFriend(person)}
                                className="w-full px-3 py-1.5 bg-teal-600 text-white text-sm font-semibold rounded-lg hover:bg-teal-500 active:bg-teal-700 transition-colors"
                            >
                                友達になる
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center space-y-6 py-8 h-full flex flex-col justify-center items-center">
                    <div className="flex justify-center text-slate-400">
                        <SearchIcon />
                    </div>
                    <div>
                        <p className="font-semibold text-slate-700">新しいユーザーが見つかりません</p>
                        <p className="text-slate-600 mt-2 text-sm">他の人が登録するとここに表示されます。</p>
                    </div>
                </div>
            )
        )}
      </div>
    </div>
  );
};

export default FriendsScreen;