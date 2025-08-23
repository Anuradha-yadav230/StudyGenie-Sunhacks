import React, { useState } from 'react';
import { GraduationCap, Mail, Lock } from '../components/IconComponents';

interface LoginPageProps {
  onLogin: (email: string) => void;
}

const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      onLogin(email);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen p-4 bg-zinc-100 dark:bg-zinc-950 overflow-hidden">
       {/* Background decorative pattern */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 dark:opacity-[0.02]"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-100 dark:from-zinc-950"></div>

      <div className="relative z-10 w-full max-w-sm p-8 space-y-6 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-sm border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-2xl text-center transition-all">
        <div className="flex justify-center">
          <GraduationCap className="w-20 h-20 text-primary-500" />
        </div>
        <div className="space-y-2">
            <h1 className="text-4xl font-extrabold text-zinc-900 dark:text-white">
            Ready to learn?
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400 font-serif text-lg">
            Sign in or create an account to start.
            </p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
             <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
             <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full py-3 pl-10 pr-4 text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"
              />
          </div>
           <div className="relative">
             <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
             <input
                type="password"
                placeholder="Password (demo only)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full py-3 pl-10 pr-4 text-zinc-700 dark:text-zinc-200 bg-zinc-100 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition"
              />
          </div>
          <button
            type="submit"
            className="w-full flex items-center justify-center gap-3 py-3 px-4 text-white bg-primary-600 hover:bg-primary-700 font-semibold rounded-lg shadow-md transition-all duration-300 transform hover:scale-105 disabled:bg-zinc-400 disabled:scale-100"
            disabled={!email}
          >
            Login / Sign Up
          </button>
        </form>
        <p className="text-xs text-zinc-400 dark:text-zinc-500 pt-4">
            All your data is stored locally in your browser.
        </p>
      </div>
    </div>
  );
};

export default LoginPage;