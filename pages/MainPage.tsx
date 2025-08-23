import React, { useState, useEffect, useCallback, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import UploadNotesView from '../views/UploadNotesView';
import DashboardView, { Badge } from '../views/DashboardView';
import SchedulerView from '../views/SchedulerView';
import PomodoroTimerView from '../views/PomodoroTimerView';
import { Flame, BrainCircuit, FileText, BookOpen, Star, Award } from '../components/IconComponents';
import { Task } from '../types';

type View = 'dashboard' | 'upload' | 'scheduler' | 'pomodoro';

interface MainPageProps {
  onLogout: () => void;
  userEmail: string;
}

// Define all possible badges in the app
const ALL_BADGES: Badge[] = [
  { id: 'streak_1', name: 'Streak Starter', description: 'Achieve a 1-day streak.', icon: Flame },
  { id: 'streak_3', name: 'On Fire!', description: 'Maintain a 3-day streak.', icon: Award },
  { id: 'quiz_1', name: 'Quiz Whiz', description: 'Complete your first quiz.', icon: BrainCircuit },
  { id: 'quiz_5', name: 'Quiz Master', description: 'Complete 5 quizzes.', icon: Star },
  { id: 'generate_1', name: 'Note Master', description: 'Generate your first study guide.', icon: FileText },
  { id: 'generate_10', name: 'Librarian', description: 'Generate 10 study guides.', icon: BookOpen },
];

interface DailyProgress {
    date: string;
    xp: number;
}

export interface UserProgress {
    xp: number;
    quizzesSolved: number;
    guidesGenerated: number;
    badges: string[]; // array of badge IDs
    dailyProgress: DailyProgress[];
}

const POMODORO_DURATIONS = {
  work: 25,
  shortBreak: 5,
  longBreak: 15,
};
type PomodoroMode = keyof typeof POMODORO_DURATIONS;

const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning!";
    if (hour < 18) return "Good afternoon!";
    return "Good evening!";
};

const MainPage: React.FC<MainPageProps> = ({ onLogout, userEmail }) => {
  const [activeView, setActiveView] = useState<View>('dashboard');
  
  // User-specific localStorage keys
  const progressKey = `studyGenieProgress_${userEmail}`;
  const streakKey = `studyGenieStreak_${userEmail}`;
  const tasksKey = `studyGenieTasks_${userEmail}`;
  const notifiedTaskIdsKey = `studyGenieNotifiedTaskIds_${userEmail}`;

  const [streak, setStreak] = useState(0);
  
  const [userProgress, setUserProgress] = useState<UserProgress>(() => {
    try {
        const savedProgress = localStorage.getItem(progressKey);
        return savedProgress ? JSON.parse(savedProgress) : {
            xp: 0, quizzesSolved: 0, guidesGenerated: 0, badges: [], dailyProgress: [],
        };
    } catch (error) {
        console.error("Failed to parse user progress from localStorage", error);
        return { xp: 0, quizzesSolved: 0, guidesGenerated: 0, badges: [], dailyProgress: [] };
    }
  });

  const [tasks, setTasks] = useState<Record<string, Task[]>>(() => {
    try {
        const savedTasks = localStorage.getItem(tasksKey);
        return savedTasks ? JSON.parse(savedTasks) : {};
    } catch (error) {
        console.error("Failed to load tasks from localStorage", error);
        return {};
    }
  });

  // --- Pomodoro State and Logic ---
  const [pomodoroMode, setPomodoroMode] = useState<PomodoroMode>('work');
  const [pomodoroTimeRemaining, setPomodoroTimeRemaining] = useState(POMODORO_DURATIONS.work * 60);
  const [pomodoroIsActive, setPomodoroIsActive] = useState(false);
  const pomodoroIntervalRef = useRef<number | null>(null);
  const pomodoroAudioRef = useRef<HTMLAudioElement | null>(null);

  const [notifiedTaskIds, setNotifiedTaskIds] = useState<Set<string>>(() => {
    try {
        const savedDataRaw = localStorage.getItem(notifiedTaskIdsKey);
        if (!savedDataRaw) return new Set();

        const savedData = JSON.parse(savedDataRaw);
        const today = new Date().toISOString().split('T')[0];
        
        // If the saved IDs are not from today, discard them.
        if (savedData.date !== today) {
            return new Set();
        }
        return new Set(savedData.ids || []);
    } catch {
        return new Set();
    }
  });

  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const dataToSave = {
        date: today,
        ids: Array.from(notifiedTaskIds)
    };
    localStorage.setItem(notifiedTaskIdsKey, JSON.stringify(dataToSave));
  }, [notifiedTaskIds, notifiedTaskIdsKey]);

  const requestNotificationPermission = useCallback(() => {
    // Request notification permission on a user action
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        Notification.requestPermission();
    }
  }, []);

  // Load streak from localStorage
  useEffect(() => {
    const streakData = JSON.parse(localStorage.getItem(streakKey) || '{}');
    const today = new Date().toDateString();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    if (streakData.lastVisit === today || streakData.lastVisit === yesterday.toDateString()) {
      setStreak(streakData.streak || 0);
    } else {
      setStreak(0);
      localStorage.setItem(streakKey, JSON.stringify({ streak: 0, lastVisit: null }));
    }
  }, [streakKey]);

  // Save progress to localStorage whenever it changes
  useEffect(() => {
      localStorage.setItem(progressKey, JSON.stringify(userProgress));
  }, [userProgress, progressKey]);

  // Save tasks to localStorage whenever they change
  useEffect(() => {
      localStorage.setItem(tasksKey, JSON.stringify(tasks));
  }, [tasks, tasksKey]);
  
  // Check for new badges when progress updates
  useEffect(() => {
    const newBadges: string[] = [];
    if (streak >= 1 && !userProgress.badges.includes('streak_1')) newBadges.push('streak_1');
    if (streak >= 3 && !userProgress.badges.includes('streak_3')) newBadges.push('streak_3');
    if (userProgress.quizzesSolved >= 1 && !userProgress.badges.includes('quiz_1')) newBadges.push('quiz_1');
    if (userProgress.quizzesSolved >= 5 && !userProgress.badges.includes('quiz_5')) newBadges.push('quiz_5');
    if (userProgress.guidesGenerated >= 1 && !userProgress.badges.includes('generate_1')) newBadges.push('generate_1');
    if (userProgress.guidesGenerated >= 10 && !userProgress.badges.includes('generate_10')) newBadges.push('generate_10');

    if (newBadges.length > 0) {
        setUserProgress(prev => ({ ...prev, badges: [...prev.badges, ...newBadges] }));
    }
  }, [streak, userProgress.quizzesSolved, userProgress.guidesGenerated, userProgress.badges]);

  const addXp = useCallback((amount: number) => {
    const today = new Date().toISOString().split('T')[0];
    setUserProgress(prev => {
        const progressByDate = new Map(prev.dailyProgress.map(d => [d.date, d.xp]));
        progressByDate.set(today, (progressByDate.get(today) || 0) + amount);
        
        const sortedProgress = Array.from(progressByDate.entries())
            .map(([date, xp]) => ({ date, xp }))
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 7);

        return { ...prev, xp: prev.xp + amount, dailyProgress: sortedProgress };
    });
  }, []);

  const updateStreak = useCallback(() => {
    const today = new Date().toDateString();
    const streakData = JSON.parse(localStorage.getItem(streakKey) || '{}');

    if (streakData.lastVisit !== today) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const newStreak = streakData.lastVisit === yesterday.toDateString() ? (streakData.streak || 0) + 1 : 1;
        setStreak(newStreak);
        localStorage.setItem(streakKey, JSON.stringify({ streak: newStreak, lastVisit: today }));
    }
  }, [streakKey]);

  const handleGenerateSuccess = () => {
    updateStreak();
    addXp(50);
    setUserProgress(prev => ({...prev, guidesGenerated: prev.guidesGenerated + 1}));
  };
  
  const handleQuizComplete = (score: number, totalQuestions: number) => {
    updateStreak();
    const xpGained = 100 + (score * 10);
    addXp(xpGained);
    setUserProgress(prev => ({...prev, quizzesSolved: prev.quizzesSolved + 1}));
  };

  const handlePomodoroComplete = useCallback(() => {
    updateStreak();
    addXp(25);
  }, [addXp, updateStreak]);

  // --- Pomodoro Timer Effects ---
  const pausePomodoro = useCallback(() => {
    if (pomodoroIntervalRef.current) {
      clearInterval(pomodoroIntervalRef.current);
      pomodoroIntervalRef.current = null;
      setPomodoroIsActive(false);
    }
  }, []);

  const startPomodoro = useCallback(async () => {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
        await Notification.requestPermission();
    }
    
    if (pomodoroIntervalRef.current !== null || pomodoroTimeRemaining <= 0) return;
    setPomodoroIsActive(true);
    pomodoroIntervalRef.current = window.setInterval(() => {
      setPomodoroTimeRemaining(prev => prev - 1);
    }, 1000);
  }, [pomodoroTimeRemaining]);

  const selectPomodoroMode = useCallback((newMode: PomodoroMode) => {
    pausePomodoro();
    setPomodoroMode(newMode);
    setPomodoroTimeRemaining(POMODORO_DURATIONS[newMode] * 60);
  }, [pausePomodoro]);
  
  const resetPomodoro = useCallback(() => {
    pausePomodoro();
    setPomodoroTimeRemaining(POMODORO_DURATIONS[pomodoroMode] * 60);
  }, [pausePomodoro, pomodoroMode]);

  // --- Scheduler Reminder Logic ---
  const checkScheduledTasks = useCallback(() => {
      const now = new Date();
      const todayKey = now.toISOString().split('T')[0];
      const todaysTasks = tasks[todayKey] || [];
      const newNotifiedIds = new Set<string>();

      for (const task of todaysTasks) {
        if (notifiedTaskIds.has(task.id) || task.completed) {
          continue;
        }

        const [hours, minutes] = task.time.split(':').map(Number);
        const taskDateTime = new Date(now);
        taskDateTime.setHours(hours, minutes, 0, 0);

        const timeDiff = taskDateTime.getTime() - now.getTime();
        
        // Check for tasks from 30s ago to 60s from now to catch reminders
        // missed due to browser throttling of background tabs.
        if (timeDiff >= -30000 && timeDiff <= 60000) {
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('Task Reminder', {
              body: `Your task "${task.text}" is due now.`,
              icon: '/vite.svg',
            });
          }
          
          if ('vibrate' in navigator) {
            navigator.vibrate([200, 100, 200]);
          }
          
          newNotifiedIds.add(task.id);
        }
      }

      if (newNotifiedIds.size > 0) {
        setNotifiedTaskIds(prev => new Set([...prev, ...newNotifiedIds]));
      }
  }, [tasks, notifiedTaskIds]);

  // Interval to check for tasks
  useEffect(() => {
    const reminderInterval = setInterval(checkScheduledTasks, 30000); // Check every 30 seconds
    return () => {
      clearInterval(reminderInterval);
    };
  }, [checkScheduledTasks]);

  // Check for tasks immediately when the tab becomes visible again
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkScheduledTasks();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [checkScheduledTasks]);

  useEffect(() => {
    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
        const secs = (seconds % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };

    if (pomodoroIsActive) {
        document.title = `${formatTime(pomodoroTimeRemaining)} - StudyGenie`;
    } else {
        document.title = 'StudyGenie: AI Study Guide Generator';
    }
    
    if (pomodoroTimeRemaining <= 0) {
        pomodoroAudioRef.current?.play();
        if (pomodoroMode === 'work') {
            handlePomodoroComplete();
        }
        pausePomodoro();

        if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            new Notification('Pomodoro Complete!', {
                body: pomodoroMode === 'work' ? 'Time for a break!' : 'Break is over, time to focus!',
                icon: '/vite.svg'
            });
        }
    }
  }, [pomodoroTimeRemaining, pomodoroIsActive, pomodoroMode, pausePomodoro, handlePomodoroComplete]);


  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView streak={streak} progress={userProgress} allBadges={ALL_BADGES} greeting={getGreeting()} />;
      case 'upload':
        return <UploadNotesView onGenerateSuccess={handleGenerateSuccess} onQuizComplete={handleQuizComplete} />;
      case 'scheduler':
        return <SchedulerView tasks={tasks} onTasksChange={setTasks} onRequestNotificationPermission={requestNotificationPermission} />;
      case 'pomodoro':
        return <PomodoroTimerView 
                    mode={pomodoroMode}
                    timeRemaining={pomodoroTimeRemaining}
                    isActive={pomodoroIsActive}
                    onSelectMode={selectPomodoroMode}
                    onStart={startPomodoro}
                    onPause={pausePomodoro}
                    onReset={resetPomodoro}
                    showPreAlert={pomodoroIsActive && pomodoroTimeRemaining > 0 && pomodoroTimeRemaining <= 10}
                />;
      default:
        return <UploadNotesView onGenerateSuccess={handleGenerateSuccess} onQuizComplete={handleQuizComplete} />;
    }
  };

  return (
    <div className="flex h-screen">
      <Sidebar activeView={activeView} setActiveView={setActiveView} onLogout={onLogout} />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto bg-zinc-100 dark:bg-zinc-950">
        <header className="flex justify-between items-center mb-8">
            <div>
                 <h1 className="text-3xl font-bold text-zinc-800 dark:text-zinc-100 capitalize">{activeView === 'upload' ? 'Upload Notes' : activeView}</h1>
                 {activeView === 'dashboard' && <p className="text-zinc-500 font-serif">{getGreeting()}</p>}
            </div>
            <div className="bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-300 rounded-full px-4 py-2 flex items-center gap-2 shadow-sm border border-amber-200 dark:border-amber-800">
                <Flame className="w-5 h-5" />
                <span className="font-bold text-lg">{streak}</span>
            </div>
        </header>
        {renderView()}
         <footer className="text-center p-4 text-sm text-zinc-500 dark:text-zinc-400 mt-8">
            <p>Made with 🧠 by sunhacks | &copy; {new Date().getFullYear()} StudyGenie</p>
        </footer>
      </main>
      <audio ref={pomodoroAudioRef} src="https://upload.wikimedia.org/wikipedia/commons/e/e4/Digital_alarm_clock.ogg" preload="auto" />
    </div>
  );
};

export default MainPage;