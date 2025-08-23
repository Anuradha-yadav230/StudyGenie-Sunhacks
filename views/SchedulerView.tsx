import React, { useState, useEffect, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Trash2 } from '../components/IconComponents';
import { Task } from '../types';

const formatDateKey = (date: Date): string => {
  return date.toISOString().split('T')[0]; // YYYY-MM-DD
};

const getTaskBorderColor = (taskTime: string, taskDate: Date, completed: boolean): string => {
    if (completed) return 'border-slate-300 dark:border-slate-700';

    const now = new Date();
    const taskDateTime = new Date(taskDate);
    const [hours, minutes] = taskTime.split(':').map(Number);
    taskDateTime.setHours(hours, minutes, 0, 0);

    if (taskDateTime < now) return 'border-red-500'; // Overdue
    
    const diffHours = (taskDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);
    if (diffHours <= 24) return 'border-amber-500'; // Due in 24h
    if (diffHours <= 72) return 'border-yellow-400'; // Due in 3 days
    
    return 'border-emerald-500'; // Due later
};

const formatTime12Hour = (time24: string): string => {
    if (!time24) return '';
    const [hours, minutesStr] = time24.split(':');
    const hoursNum = parseInt(hours, 10);
    const minutes = parseInt(minutesStr, 10);
    
    const ampm = hoursNum >= 12 ? 'PM' : 'AM';
    const hours12 = hoursNum % 12 || 12; // Convert hour to 12-hour format, 0 and 12 should be 12.
    
    return `${hours12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
};

interface SchedulerViewProps {
    onRequestNotificationPermission: () => void;
    tasks: Record<string, Task[]>;
    onTasksChange: (tasks: Record<string, Task[]>) => void;
}

type NotificationPermission = 'default' | 'granted' | 'denied';

const SchedulerView: React.FC<SchedulerViewProps> = ({ onRequestNotificationPermission, tasks, onTasksChange }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [newTaskText, setNewTaskText] = useState('');
    const [newTaskTime, setNewTaskTime] = useState('12:00');
    const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

    useEffect(() => {
        const checkPermission = () => {
             if ('Notification' in window) {
                setNotificationPermission(Notification.permission);
            }
        };
        checkPermission();
        // Also check when tab becomes visible, as user might change permission in another tab
        document.addEventListener('visibilitychange', checkPermission);
        return () => document.removeEventListener('visibilitychange', checkPermission);
    }, []);

    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();

    const changeMonth = (amount: number) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(newDate.getMonth() + amount);
            return newDate;
        });
    };

    const handleAddTask = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTaskText.trim()) return;

        if (notificationPermission === 'default') {
            onRequestNotificationPermission();
        }

        const key = formatDateKey(selectedDate);
        const newTask: Task = {
            id: Date.now().toString(),
            text: newTaskText,
            time: newTaskTime,
            completed: false,
        };
        const updatedTasks = { ...tasks };
        updatedTasks[key] = [...(updatedTasks[key] || []), newTask].sort((a,b) => a.time.localeCompare(b.time));
        onTasksChange(updatedTasks);
        setNewTaskText('');
    };
    
    const handleRemoveTask = (taskId: string) => {
        const key = formatDateKey(selectedDate);
        const updatedTasks = { ...tasks };
        updatedTasks[key] = updatedTasks[key].filter(task => task.id !== taskId);
        if (updatedTasks[key].length === 0) {
            delete updatedTasks[key];
        }
        onTasksChange(updatedTasks);
    };

    const handleToggleCompletion = (taskId: string) => {
        const key = formatDateKey(selectedDate);
        const updatedTasks = { ...tasks };
        updatedTasks[key] = updatedTasks[key].map(task =>
            task.id === taskId ? { ...task, completed: !task.completed } : task
        );
        onTasksChange(updatedTasks);
    };

    const selectedDayTasks = useMemo(() => {
        return tasks[formatDateKey(selectedDate)] || [];
    }, [tasks, selectedDate]);

    const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const renderNotificationStatus = () => {
        if (!('Notification' in window)) {
            return (
                 <div className="p-3 text-xs text-center text-slate-500 bg-slate-100 dark:bg-slate-800 rounded-lg mt-4">
                    Notifications are not supported by your browser.
                </div>
            );
        }
        
        switch(notificationPermission) {
            case 'granted':
                return (
                    <div className="p-3 text-xs text-center text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 rounded-lg mt-4">
                        ✔️ Reminders are enabled.
                    </div>
                );
            case 'denied':
                 return (
                    <div className="p-3 text-xs text-center text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 rounded-lg mt-4">
                        ❌ Reminders are blocked. Please enable them in your browser settings.
                    </div>
                );
            case 'default':
                return (
                    <button onClick={onRequestNotificationPermission} className="w-full text-center p-3 text-sm font-semibold text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/30 rounded-lg mt-4 hover:bg-primary-100 dark:hover:bg-primary-900/50 transition-colors">
                        🔔 Enable Reminders
                    </button>
                );
            default:
                return null;
        }
    };

    return (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-5 gap-6 h-full">
            {/* Calendar Section */}
            <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                        {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    </h2>
                    <div className="flex items-center gap-2">
                        <button onClick={() => changeMonth(-1)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"><ChevronLeft className="w-5 h-5" /></button>
                        <button onClick={() => setCurrentDate(new Date())} className="text-sm font-semibold px-3 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">Today</button>
                        <button onClick={() => changeMonth(1)} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"><ChevronRight className="w-5 h-5" /></button>
                    </div>
                </div>
                <div className="grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500 dark:text-slate-400">
                    {weekDays.map(day => <div key={day} className="py-2">{day}</div>)}
                </div>
                <div className="grid grid-cols-7 gap-1">
                    {Array.from({ length: firstDayOfMonth }).map((_, i) => <div key={`empty-${i}`} />)}
                    {Array.from({ length: daysInMonth }).map((_, day) => {
                        const dayNumber = day + 1;
                        const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), dayNumber);
                        const dateKey = formatDateKey(date);
                        const isToday = dateKey === formatDateKey(new Date());
                        const isSelected = dateKey === formatDateKey(selectedDate);
                        const hasTasks = tasks[dateKey] && tasks[dateKey].length > 0;

                        return (
                            <button key={dayNumber} onClick={() => setSelectedDate(date)} className={`relative h-12 w-full rounded-full flex items-center justify-center transition-all duration-200 text-sm transform hover:scale-110 ${
                                isSelected ? 'bg-primary-500 text-white font-bold shadow-lg' : 
                                isToday ? 'bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 font-semibold' : 
                                'hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}>
                                {dayNumber}
                                {hasTasks && <span className={`absolute bottom-2 h-1.5 w-1.5 rounded-full ${isSelected ? 'bg-white' : 'bg-primary-500'}`}></span>}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Tasks Section */}
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-lg border border-slate-200 dark:border-slate-800 flex flex-col">
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">
                    Tasks for {selectedDate.toLocaleDateString('default', { weekday: 'long', month: 'long', day: 'numeric' })}
                </h3>
                <form onSubmit={handleAddTask} className="flex items-center gap-2 mb-4">
                    <input type="text" value={newTaskText} onChange={e => setNewTaskText(e.target.value)} placeholder="New study task..." className="flex-1 p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-100 dark:bg-slate-800 focus:ring-2 focus:ring-primary-500" />
                    <input type="time" value={newTaskTime} onChange={e => setNewTaskTime(e.target.value)} className="p-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-slate-100 dark:bg-slate-800 focus:ring-2 focus:ring-primary-500" />
                    <button type="submit" className="bg-primary-500 text-white p-2 rounded-lg hover:bg-primary-600 transition-colors"><Plus className="w-6 h-6" /></button>
                </form>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 -mr-2">
                    {selectedDayTasks.length > 0 ? (
                        selectedDayTasks.map(task => (
                            <div key={task.id} className={`flex items-center gap-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-800/50 border-l-4 transition-all ${getTaskBorderColor(task.time, selectedDate, task.completed)}`}>
                                <input type="checkbox" checked={task.completed} onChange={() => handleToggleCompletion(task.id)} className="h-5 w-5 rounded text-primary-500 focus:ring-primary-500 border-slate-300" />
                                <div className="flex-1">
                                    <p className={`font-medium ${task.completed ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-800 dark:text-slate-100'}`}>{task.text}</p>
                                    <p className={`text-sm ${task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-500 dark:text-slate-400'}`}>{formatTime12Hour(task.time)}</p>
                                </div>
                                <button onClick={() => handleRemoveTask(task.id)} className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"><Trash2 className="w-5 h-5" /></button>
                            </div>
                        ))
                    ) : (
                        <div className="text-center py-10">
                            <p className="text-slate-500 dark:text-slate-400">No tasks for this day.</p>
                            <p className="text-sm text-slate-400 dark:text-slate-500">Time for a break, or add a new task!</p>
                        </div>
                    )}
                </div>
                 {renderNotificationStatus()}
            </div>
        </div>
    );
};

export default SchedulerView;