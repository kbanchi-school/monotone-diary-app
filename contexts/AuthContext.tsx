import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User, AuthContextType, UserProfile, ExchangeDiaryEntry, Notification } from '../types';

const AuthContext = createContext<AuthContextType | null>(null);

const simpleHash = async (text: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const getUsers = (): User[] => {
    try {
      const users = localStorage.getItem('users');
      return users ? JSON.parse(users) : [];
    } catch (error) {
      console.error("Failed to parse users from localStorage", error);
      return [];
    }
  };
  
  const getAllUsers = (): User[] => {
    return getUsers();
  };

  const saveUsers = (users: User[]) => {
    localStorage.setItem('users', JSON.stringify(users));
  };

  const register = async (username: string, password: string) => {
    const users = getUsers();
    if (users.find(u => u.username === username)) {
      throw new Error('このユーザー名は既に使用されています');
    }
    const passwordHash = await simpleHash(password);
    const newUser: User = { 
      username, 
      passwordHash, 
      diaries: {},
      profile: {
        icon: '😊',
        birthday: '',
        bio: '',
      },
      friends: [],
      exchangeDiaries: {},
      notifications: [],
    };
    saveUsers([...users, newUser]);
  };

  const login = async (username: string, password: string) => {
    const users = getUsers();
    const foundUser = users.find(u => u.username === username);
    const passwordHash = await simpleHash(password);

    if (foundUser && foundUser.passwordHash === passwordHash) {
      setUser(foundUser);
      localStorage.setItem('currentUser', JSON.stringify(foundUser));
    } else {
      throw new Error('ユーザー名またはパスワードが違います');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  const saveDiary = async (date: string, content: string) => {
    if (!user) throw new Error('ログインしていません');
    
    const updatedUser = { ...user, diaries: { ...user.diaries, [date]: content } };
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username === user.username);
    if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      saveUsers(users);
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  const getDiary = async (date: string) => {
    if (!user) return null;
    return user.diaries[date] || null;
  };

  const updateProfile = async (profile: UserProfile) => {
    if (!user) throw new Error('ログインしていません');
    
    const updatedUser = { ...user, profile };
    
    const users = getUsers();
    const userIndex = users.findIndex(u => u.username === user.username);
    if (userIndex !== -1) {
      users[userIndex] = updatedUser;
      saveUsers(users);
      setUser(updatedUser);
      localStorage.setItem('currentUser', JSON.stringify(updatedUser));
    }
  };

  const addFriend = async (friendUsername: string) => {
    if (!user) throw new Error('ログインしていません');

    const users = getUsers();
    const currentUserIndex = users.findIndex(u => u.username === user.username);
    const friendUserIndex = users.findIndex(u => u.username === friendUsername);

    if (currentUserIndex === -1 || friendUserIndex === -1) {
      throw new Error('ユーザーが見つかりません');
    }

    // Add friend to current user
    if (!users[currentUserIndex].friends.includes(friendUsername)) {
      users[currentUserIndex].friends.push(friendUsername);
    }

    // Add current user to friend
    if (!users[friendUserIndex].friends.includes(user.username)) {
      users[friendUserIndex].friends.push(user.username);
    }

    saveUsers(users);
    
    const updatedUser = users[currentUserIndex];
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  };
  
  const addSampleUser = async (sampleUser: User) => {
    const users = getUsers();
    if (!users.find(u => u.username === sampleUser.username)) {
      saveUsers([...users, sampleUser]);
    }
  };


  const saveExchangeDiary = async (friendUsername: string, content: string) => {
    if (!user) throw new Error('ログインしていません');

    const newEntry: ExchangeDiaryEntry = {
      sender: user.username,
      content,
      timestamp: Date.now(),
    };

    const users = getUsers();
    const currentUserIndex = users.findIndex(u => u.username === user.username);
    const friendUserIndex = users.findIndex(u => u.username === friendUsername);

    if (currentUserIndex === -1 || friendUserIndex === -1) {
      throw new Error('ユーザーが見つかりません');
    }
    
    // Update my diary
    const updatedMyDiaries = { ...users[currentUserIndex].exchangeDiaries };
    if (!updatedMyDiaries[friendUsername]) updatedMyDiaries[friendUsername] = [];
    updatedMyDiaries[friendUsername].push(newEntry);
    users[currentUserIndex].exchangeDiaries = updatedMyDiaries;

    // Update friend's diary
    const updatedFriendDiaries = { ...users[friendUserIndex].exchangeDiaries };
    if (!updatedFriendDiaries[user.username]) updatedFriendDiaries[user.username] = [];
    updatedFriendDiaries[user.username].push(newEntry);
    users[friendUserIndex].exchangeDiaries = updatedFriendDiaries;

    // Add notification to friend
    const newNotification: Notification = {
      id: `${Date.now()}-${user.username}`,
      type: 'new_diary',
      from: user.username,
      message: `${user.username}さんから新しい日記が届きました。`,
      timestamp: Date.now(),
      read: false,
    };
    if (!users[friendUserIndex].notifications) {
        users[friendUserIndex].notifications = [];
    }
    users[friendUserIndex].notifications.push(newNotification);
    
    saveUsers(users);
    
    // Update current user state
    const updatedUser = users[currentUserIndex];
    setUser(updatedUser);
    localStorage.setItem('currentUser', JSON.stringify(updatedUser));
  };

  const markNotificationsAsRead = async () => {
    if (!user) return;
    
    const users = getUsers();
    const currentUserIndex = users.findIndex(u => u.username === user.username);

    if (currentUserIndex !== -1) {
      const currentUser = users[currentUserIndex];
      // notificationsプロパティが存在することを確認
      if (currentUser.notifications) {
        const updatedNotifications = currentUser.notifications.map(n => ({ ...n, read: true }));
        currentUser.notifications = updatedNotifications;
        
        saveUsers(users);
        
        setUser(currentUser);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
      }
    }
  };


  return (
    <AuthContext.Provider value={{ user, loading, register, login, logout, saveDiary, getDiary, updateProfile, getAllUsers, saveExchangeDiary, addFriend, addSampleUser, markNotificationsAsRead }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};