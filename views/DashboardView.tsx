import React from 'react';
import { Flame, Sparkles, CheckCircle } from '../components/IconComponents';
import { UserProgress } from '../pages/MainPage';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
}

interface DashboardViewProps {
    streak: number;
    progress: UserProgress;
    allBadges: Badge[];
    greeting: string;
}

const StatCard: React.FC<{icon: React.ElementType, label: string, value: string | number, color: string}> = ({ icon: Icon, label, value, color }) => (
    <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl flex items-center gap-4 shadow-lg border border-zinc-200 dark:border-zinc-800">
        <div className={`p-3 rounded-xl bg-gradient-to-br ${color}`}>
            <Icon className="w-8 h-8 text-white" />
        </div>
        <div>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm font-medium">{label}</p>
            <p className="text-3xl font-extrabold text-zinc-800 dark:text-zinc-100">{value}</p>
        </div>
    </div>
);

const DashboardView: React.FC<DashboardViewProps> = ({ streak, progress, allBadges }) => {
    const today = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        return d.toISOString().split('T')[0];
    }).reverse();

    const graphData = last7Days.map(date => {
        const dayData = progress.dailyProgress.find(p => p.date === date);
        return { date, xp: dayData?.xp || 0 };
    });

    const maxXP = Math.max(50, ...graphData.map(d => d.xp));

    return (
        <div className="animate-fade-in space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard icon={Flame} label="Current Streak" value={`${streak} days`} color="from-amber-400 to-amber-600" />
                <StatCard icon={Sparkles} label="XP Points" value={progress.xp} color="from-primary-400 to-primary-600" />
                <StatCard icon={CheckCircle} label="Quizzes Solved" value={progress.quizzesSolved} color="from-emerald-400 to-emerald-600" />
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100 mb-4">Weekly Activity</h3>
                <div className="flex justify-between items-end h-48 space-x-2">
                    {graphData.map(({ date, xp }) => (
                        <div key={date} className="flex-1 flex flex-col items-center justify-end gap-1 group">
                            <div className="relative w-full h-full flex items-end justify-center">
                                <div 
                                    className="w-3/4 bg-primary-300 dark:bg-primary-800/70 rounded-t-lg bg-gradient-to-t from-primary-400 to-primary-300 dark:from-primary-700 dark:to-primary-600 group-hover:opacity-100 opacity-80 transition-all duration-300" 
                                    style={{ height: `${(xp / maxXP) * 100}%` }}
                                ></div>
                                <span className="absolute -top-6 text-xs font-bold text-primary-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300">{xp} XP</span>
                            </div>
                            <p className="text-xs text-zinc-500 dark:text-zinc-400">{new Date(date + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' })}</p>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl shadow-lg border border-zinc-200 dark:border-zinc-800">
                <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100 mb-4">Badges</h3>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {allBadges.map(badge => {
                        const isUnlocked = progress.badges.includes(badge.id);
                        return (
                            <div key={badge.id} className="group relative flex flex-col items-center text-center p-4 rounded-xl bg-zinc-100 dark:bg-zinc-800/50 transition-transform duration-300 hover:scale-105 hover:-translate-y-1">
                                {isUnlocked && <div className="absolute -inset-0.5 bg-gradient-to-r from-amber-400 to-primary-500 rounded-lg blur opacity-50 group-hover:opacity-75 transition duration-1000 group-hover:duration-200"></div>}
                                <div className="relative">
                                    <badge.icon className={`w-12 h-12 mb-2 transition-all duration-300 ${isUnlocked ? 'text-primary-500' : 'text-zinc-400 dark:text-zinc-500 grayscale'}`} />
                                </div>
                                <p className={`font-semibold text-sm ${isUnlocked ? 'text-zinc-700 dark:text-zinc-200' : 'text-zinc-500 dark:text-zinc-400'}`}>{badge.name}</p>
                                <div className="absolute bottom-full z-10 mb-2 w-48 p-2 text-xs text-white bg-zinc-900 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                    {badge.description}
                                    {!isUnlocked && <span className="font-bold block mt-1">(Locked)</span>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default DashboardView;