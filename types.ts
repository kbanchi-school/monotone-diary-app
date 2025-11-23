
export interface UserProfile {
  icon: string;
  birthday: string;
  bio: string;
}

export interface ExchangeDiaryEntry {
  sender: string;
  content: string;
  timestamp: number;
}

export interface Notification {
  id: string;
  type: 'new_diary' | 'system';
  from: string;
  message: string;
  timestamp: number;
  read: boolean;
}

export interface User {
  username: string;
  passwordHash: string;
  diaries: Record<string, string>;
  profile: UserProfile;
  friends: string[];
  blockedUsers: string[];
  exchangeDiaries: Record<string, ExchangeDiaryEntry[]>;
  notifications: Notification[];
  theme?: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  register: (username: string, password: string) => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  saveDiary: (date: string, content: string) => Promise<void>;
  getDiary: (date: string) => Promise<string | null>;
  updateProfile: (profile: UserProfile) => Promise<void>;
  getAllUsers: () => User[];
  saveExchangeDiary: (friendUsername: string, content: string) => Promise<void>;
  addFriend: (friendUsername: string) => Promise<void>;
  addSampleUser: (sampleUser: User) => Promise<void>;
  markNotificationsAsRead: () => Promise<void>;
  blockUser: (friendUsername: string) => Promise<void>;
  hasSeenOnboarding: boolean;
  completeOnboarding: () => void;
  updateTheme: (theme: string) => Promise<void>;
  currentTheme: string;
}

export enum Page {
  Home = 'HOME',
  Calendar = 'CALENDAR',
  DiaryEntry = 'DIARY_ENTRY',
  Profile = 'PROFILE',
  Friends = 'FRIENDS',
  Notifications = 'NOTIFICATIONS',
  ExchangeDiary = 'EXCHANGE_DIARY',
}