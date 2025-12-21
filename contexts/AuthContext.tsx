
import React, { createContext, useState, useEffect, useContext, ReactNode } from 'react';
import { User, AuthContextType, UserProfile, ExchangeDiaryEntry, Notification } from '../types';

const AuthContext = createContext<AuthContextType | null>(null);

const simpleHash = async (text: string) => {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2, '0')).join('');
};

// Theme Definitions
const themes: Record<string, Record<string, string>> = {
  mocha: {
    '--color-bg-base': '#FFF5F5',       // Pale Pink / Cream
    '--color-bg-sub': '#FDE8E8',        // Slightly darker pink
    '--color-bg-accent': '#EAC8C8',     // Muted Pink border
    '--color-bg-accent-hover': '#D7B4B4',
    '--color-bg-dark': '#8D6E63',
    
    '--color-primary': '#8D6E63',       // Brown
    '--color-primary-hover': '#795548',
    '--color-primary-active': '#5D4037',
    '--color-primary-light': '#D7CCC8',
    '--color-primary-text': '#FFFFFF',

    '--color-surface-50': '#FFFAFA',
    '--color-surface-100': '#FBE9E7',
    '--color-surface-200': '#EFEBE9',

    '--color-text-main': '#4E342E',     // Dark Brown
    '--color-text-dark': '#3E2723',
    '--color-text-black': '#281A16',
    '--color-text-medium': '#6D4C41',
    '--color-text-light': '#8D6E63',
    '--color-text-muted': '#A1887F',
    '--color-text-disabled': '#D7CCC8',
  },
  soda: {
    '--color-bg-base': '#F0F9FF',       // Sky 50
    '--color-bg-sub': '#E0F2FE',        // Sky 100
    '--color-bg-accent': '#BAE6FD',     // Sky 200
    '--color-bg-accent-hover': '#7DD3FC', // Sky 300
    '--color-bg-dark': '#38BDF8',
    
    '--color-primary': '#0D9488',       // Teal 600
    '--color-primary-hover': '#14B8A6', // Teal 500
    '--color-primary-active': '#0F766E', // Teal 700
    '--color-primary-light': '#2DD4BF', // Teal 400
    '--color-primary-text': '#FFFFFF',

    '--color-surface-50': '#f8fafc',
    '--color-surface-100': '#f1f5f9',
    '--color-surface-200': '#e2e8f0',

    '--color-text-main': '#334155',     // Slate 700
    '--color-text-dark': '#1E293B',     // Slate 800
    '--color-text-black': '#0F172A',    // Slate 900
    '--color-text-medium': '#475569',   // Slate 600
    '--color-text-light': '#64748B',    // Slate 500
    '--color-text-muted': '#94A3B8',    // Slate 400
    '--color-text-disabled': '#CBD5E1', // Slate 300
  },
  matcha: {
    '--color-bg-base': '#F5F9F5',       // Mint Cream
    '--color-bg-sub': '#E6F4EA',        // Light Green
    '--color-bg-accent': '#C8E6C9',     // Green 100
    '--color-bg-accent-hover': '#A5D6A7',
    '--color-bg-dark': '#4CAF50',
    
    '--color-primary': '#558B2F',       // Olive Green
    '--color-primary-hover': '#33691E',
    '--color-primary-active': '#1B5E20',
    '--color-primary-light': '#AED581',
    '--color-primary-text': '#FFFFFF',

    '--color-surface-50': '#F1F8E9',
    '--color-surface-100': '#DCEDC8',
    '--color-surface-200': '#C5E1A5',

    '--color-text-main': '#1B5E20',     // Dark Green
    '--color-text-dark': '#003300',
    '--color-text-black': '#002200',
    '--color-text-medium': '#2E7D32',
    '--color-text-light': '#4CAF50',
    '--color-text-muted': '#81C784',
    '--color-text-disabled': '#C8E6C9',
  }
};

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasSeenOnboarding, setHasSeenOnboarding] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('mocha');

  // Apply theme to document
  const applyTheme = (themeName: string) => {
    const theme = themes[themeName] || themes.mocha;
    const root = document.documentElement;
    Object.entries(theme).forEach(([key, value]) => {
      root.style.setProperty(key, value);
    });
  };

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        const userTheme = parsedUser.theme || 'mocha';
        setCurrentTheme(userTheme);
        applyTheme(userTheme);
      } else {
        // Apply default theme even if not logged in
        applyTheme('mocha');
      }
      
      const onboardingStatus = localStorage.getItem('hasSeenOnboarding');
      if (onboardingStatus === 'true') {
        setHasSeenOnboarding(true);
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      applyTheme('mocha');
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
      blockedUsers: [],
      exchangeDiaries: {},
      notifications: [],
      theme: 'mocha',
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
      const theme = foundUser.theme || 'mocha';
      setCurrentTheme(theme);
      applyTheme(theme);
    } else {
      throw new Error('ユーザー名またはパスワードが違います');
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
    // Reset to default
    setCurrentTheme('mocha');
    applyTheme('mocha');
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

    const currentUser = users[currentUserIndex];
    const friendUser = users[friendUserIndex];

    // Ensure arrays exist
    if (!currentUser.blockedUsers) currentUser.blockedUsers = [];
    if (!friendUser.blockedUsers) friendUser.blockedUsers = [];
    if (!currentUser.friends) currentUser.friends = [];
    if (!friendUser.friends) friendUser.friends = [];

    // Check if blocked
    if (currentUser.blockedUsers.includes(friendUsername) || friendUser.blockedUsers.includes(currentUser.username)) {
       throw new Error('このユーザーとは友達になれません');
    }

    // Add friend to current user
    if (!currentUser.friends.includes(friendUsername)) {
      currentUser.friends.push(friendUsername);
    }

    // Add current user to friend
    if (!friendUser.friends.includes(currentUser.username)) {
      friendUser.friends.push(currentUser.username);
    }

    saveUsers(users);
    
    setUser(currentUser);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
  };
  
  const addSampleUser = async (sampleUser: User) => {
    const users = getUsers();
    if (!users.find(u => u.username === sampleUser.username)) {
      saveUsers([...users, sampleUser]);
    }
  };

  const blockUser = async (friendUsername: string) => {
    if (!user) throw new Error('ログインしていません');

    const users = getUsers();
    const currentUserIndex = users.findIndex(u => u.username === user.username);
    const friendUserIndex = users.findIndex(u => u.username === friendUsername);

    if (currentUserIndex === -1) {
      throw new Error('ユーザーが見つかりません');
    }

    const currentUser = users[currentUserIndex];

    if (!currentUser.blockedUsers) {
        currentUser.blockedUsers = [];
    }
    if (!currentUser.blockedUsers.includes(friendUsername)) {
        currentUser.blockedUsers.push(friendUsername);
    }

    if (currentUser.friends) {
        currentUser.friends = currentUser.friends.filter(f => f !== friendUsername);
    }
    
    if (friendUserIndex !== -1) {
        if (users[friendUserIndex].friends) {
            users[friendUserIndex].friends = users[friendUserIndex].friends.filter(f => f !== user.username);
        }
    }

    saveUsers(users);
    
    setUser(currentUser);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
  };

  const saveExchangeDiary = async (friendUsername: string, content: string) => {
    if (!user) throw new Error('ログインしていません');

    const users = getUsers();
    const currentUserIndex = users.findIndex(u => u.username === user.username);
    const friendUserIndex = users.findIndex(u => u.username === friendUsername);

    if (currentUserIndex === -1 || friendUserIndex === -1) {
      throw new Error('ユーザーが見つかりません');
    }

    const friendUser = users[friendUserIndex];
    
    if (friendUser.blockedUsers && friendUser.blockedUsers.includes(user.username)) {
        throw new Error('送信エラーが発生しました');
    }

    const newEntry: ExchangeDiaryEntry = {
      sender: user.username,
      content,
      timestamp: Date.now(),
    };
    
    const currentUser = users[currentUserIndex];
    if (!currentUser.exchangeDiaries) currentUser.exchangeDiaries = {};
    const updatedMyDiaries = { ...currentUser.exchangeDiaries };
    if (!updatedMyDiaries[friendUsername]) updatedMyDiaries[friendUsername] = [];
    updatedMyDiaries[friendUsername].push(newEntry);
    currentUser.exchangeDiaries = updatedMyDiaries;

    if (!friendUser.exchangeDiaries) friendUser.exchangeDiaries = {};
    const updatedFriendDiaries = { ...friendUser.exchangeDiaries };
    if (!updatedFriendDiaries[user.username]) updatedFriendDiaries[user.username] = [];
    updatedFriendDiaries[user.username].push(newEntry);
    friendUser.exchangeDiaries = updatedFriendDiaries;

    const newNotification: Notification = {
      id: `${Date.now()}-${user.username}`,
      type: 'new_diary',
      from: user.username,
      message: `${user.username}さんから新しい日記が届きました。`,
      timestamp: Date.now(),
      read: false,
    };
    if (!friendUser.notifications) {
        friendUser.notifications = [];
    }
    friendUser.notifications.push(newNotification);
    
    saveUsers(users);
    
    setUser(currentUser);
    localStorage.setItem('currentUser', JSON.stringify(currentUser));
  };

  const markNotificationsAsRead = async () => {
    if (!user) return;
    
    const users = getUsers();
    const currentUserIndex = users.findIndex(u => u.username === user.username);

    if (currentUserIndex !== -1) {
      const currentUser = users[currentUserIndex];
      if (currentUser.notifications) {
        const updatedNotifications = currentUser.notifications.map(n => ({ ...n, read: true }));
        currentUser.notifications = updatedNotifications;
        saveUsers(users);
        setUser(currentUser);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
      }
    }
  };

  const completeOnboarding = () => {
    localStorage.setItem('hasSeenOnboarding', 'true');
    setHasSeenOnboarding(true);
  };

  const updateTheme = async (theme: string) => {
    if (!user) {
        // Just preview if not logged in
        setCurrentTheme(theme);
        applyTheme(theme);
        return;
    }

    const users = getUsers();
    const currentUserIndex = users.findIndex(u => u.username === user.username);
    
    if (currentUserIndex !== -1) {
        const currentUser = users[currentUserIndex];
        currentUser.theme = theme;
        
        saveUsers(users);
        setUser(currentUser);
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        
        setCurrentTheme(theme);
        applyTheme(theme);
    }
  };

  return (
    <AuthContext.Provider value={{ 
        user, loading, register, login, logout, 
        saveDiary, getDiary, updateProfile, getAllUsers, 
        saveExchangeDiary, addFriend, addSampleUser, 
        markNotificationsAsRead, blockUser,
        hasSeenOnboarding, completeOnboarding,
        updateTheme, currentTheme
    }}>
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
