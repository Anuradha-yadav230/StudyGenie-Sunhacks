import React from 'react';

const DURATIONS = {
  work: 25,
  shortBreak: 5,
  longBreak: 15,
};

type Mode = keyof typeof DURATIONS;

const MODE_CONFIG = {
    work: { color: '#6366f1', textColor: 'text-primary-500', label: 'Focus' },
    shortBreak: { color: '#14b8a6', textColor: 'text-teal-500', label: 'Short Break' },
    longBreak: { color: '#8b5cf6', textColor: 'text-violet-500', label: 'Long Break' },
};

interface PomodoroTimerProps {
  mode: Mode;
  timeRemaining: number;
  isActive: boolean;
  onSelectMode: (mode: Mode) => void;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  showPreAlert: boolean;
}

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ 
  mode,
  timeRemaining,
  isActive,
  onSelectMode,
  onStart,
  onPause,
  onReset,
  showPreAlert,
}) => {

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  };

  const progressPercentage = (DURATIONS[mode] * 60 - timeRemaining) / (DURATIONS[mode] * 60) * 100;
  const currentConfig = MODE_CONFIG[mode];

  const modeButtons: {id: Mode; label: string;}[] = [
    { id: 'work', label: 'Pomodoro' },
    { id: 'shortBreak', label: 'Short Break' },
    { id: 'longBreak', label: 'Long Break' },
  ];

  return (
    <div className="p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 animate-fade-in flex flex-col items-center">
      <h2 className="text-2xl font-bold mb-4 text-slate-800 dark:text-slate-100">Pomodoro Timer</h2>
      
      <div className="flex space-x-2 mb-6 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
        {modeButtons.map(btn => (
          <button 
            key={btn.id}
            onClick={() => onSelectMode(btn.id)}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-colors ${
              mode === btn.id 
              ? 'bg-white dark:bg-slate-700/80 text-primary-600 dark:text-primary-400 shadow' 
              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700/50'
            }`}
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className={`relative w-48 h-48 rounded-full flex items-center justify-center text-4xl font-mono font-bold ${currentConfig.textColor}`}
        style={{ background: `conic-gradient(${currentConfig.color} ${progressPercentage}%, #e2e8f0 0)` }}
      >
        <div className="absolute w-40 h-40 bg-white dark:bg-slate-900 rounded-full flex items-center justify-center">
          {formatTime(timeRemaining)}
        </div>
      </div>
      <p className="mt-4 text-lg font-semibold uppercase tracking-wider">{currentConfig.label}</p>

      <div className="h-6 mt-2 flex items-center">
        {showPreAlert && (
          <p className="text-amber-500 font-semibold animate-pulse">
            Ending soon...
          </p>
        )}
      </div>

      <div className="mt-4 flex space-x-4">
        {!isActive ? (
          <button onClick={onStart} className="w-28 bg-primary-500 hover:bg-primary-600 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md disabled:bg-slate-400" disabled={timeRemaining === 0}>
            Start
          </button>
        ) : (
          <button onClick={onPause} className="w-28 bg-amber-500 hover:bg-amber-600 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md">
            Pause
          </button>
        )}
        <button onClick={onReset} className="w-28 bg-slate-400 hover:bg-slate-500 text-white font-bold py-3 px-4 rounded-lg transition-colors shadow-md">
          Reset
        </button>
      </div>
    </div>
  );
};

export default PomodoroTimer;