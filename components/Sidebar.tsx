import React from 'react';
import { GraduationCap, LayoutDashboard, FileText, Calendar, Clock, LogOut } from './IconComponents';

type View = 'dashboard' | 'upload' | 'scheduler' | 'pomodoro';

interface SidebarProps {
  activeView: View;
  setActiveView: (view: View) => void;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView, onLogout }) => {
    
  const navItems = [
    { id: 'dashboard' as View, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload' as View, label: 'Upload Notes', icon: FileText },
    { id: 'scheduler' as View, label: 'Scheduler', icon: Calendar },
    { id: 'pomodoro' as View, label: 'Pomodoro Timer', icon: Clock },
  ];

  return (
    <aside className="w-64 bg-white dark:bg-zinc-900 flex flex-col shrink-0 border-r border-zinc-200 dark:border-zinc-800">
      <div className="p-6 flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800">
        <GraduationCap className="w-10 h-10 text-primary-500" />
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Study<span className="text-primary-500">Genie</span>
        </h1>
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map(item => (
            <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full group flex items-center gap-4 p-3 rounded-lg text-left font-semibold transition-colors duration-200 ${
                    activeView === item.id 
                    ? 'bg-gradient-to-r from-primary-50 to-white dark:from-primary-500/10 dark:to-zinc-900 text-primary-600 dark:text-primary-300' 
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60'
                }`}
            >
                <item.icon className={`w-6 h-6 transition-transform group-hover:scale-110 ${activeView === item.id ? 'text-primary-500' : ''}`} />
                <span>{item.label}</span>
            </button>
        ))}
      </nav>
      <div className="p-4 border-t border-zinc-200 dark:border-zinc-800">
        <button
            onClick={onLogout}
            className="w-full group flex items-center gap-4 p-3 rounded-lg text-left font-semibold text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800/60 transition-colors duration-200"
        >
            <LogOut className="w-6 h-6 transition-transform group-hover:scale-110" />
            Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;