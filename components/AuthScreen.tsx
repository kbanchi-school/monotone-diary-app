import React, { useState, FormEvent } from 'react';
import { useAuth } from '../contexts/AuthContext';

const AuthScreen: React.FC = () => {
  const [isLogin, setIsLogin] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const { login, register } = useAuth();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (isLogin) {
        await login(username, password);
      } else {
        await register(username, password);
        setMessage('登録が完了しました！ログインしてください。');
        setIsLogin(true);
        // Don't clear username, so user can easily log in
        setPassword('');
      }
    } catch (err: any) {
      setError(err.message || 'エラーが発生しました。');
    }
  };

  return (
    <div className="min-h-screen bg-sky-50 flex flex-col justify-center items-center font-sans p-4">
      <div className="w-full max-w-sm p-8 bg-white rounded-2xl shadow-lg space-y-6">
        <h1 className="text-3xl font-bold text-center text-slate-700">
          {isLogin ? 'おかえりなさい' : 'はじめまして'}
        </h1>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600" htmlFor="username">
              ユーザー名
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-sky-100 border border-sky-200 rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none transition text-slate-900"
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600" htmlFor="password">
              パスワード
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-sky-100 border border-sky-200 rounded-xl focus:ring-2 focus:ring-teal-400 focus:outline-none transition text-slate-900"
              required
            />
          </div>
          {error && <p className="text-sm text-center text-red-500">{error}</p>}
          {message && <p className="text-sm text-center text-green-500">{message}</p>}
          <button
            type="submit"
            className="w-full py-3 bg-teal-600 text-white font-semibold rounded-xl hover:bg-teal-500 active:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-400 focus:ring-offset-2 transition-colors"
          >
            {isLogin ? 'ログイン' : 'アカウント作成'}
          </button>
        </form>
        <p className="text-center text-sm text-slate-500">
          {isLogin ? "アカウントをお持ちでないですか？" : 'すでにアカウントをお持ちですか？'}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError('');
              setMessage('');
            }}
            className="font-semibold text-teal-700 hover:underline ml-1"
          >
            {isLogin ? '新規登録' : 'ログイン'}
          </button>
        </p>
      </div>
    </div>
  );
};

export default AuthScreen;