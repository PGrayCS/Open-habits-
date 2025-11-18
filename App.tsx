import React, { useEffect, useState, useRef } from 'react';
import { Plus, LayoutGrid, List, Settings, Sparkles } from 'lucide-react';
import { Habit, HabitCategory, ReminderSettings } from './types';
import { getStoredHabits, saveHabits, calculateStreak } from './services/storage';
import { getMotivationalInsight } from './services/geminiService';
import { HabitCard } from './components/HabitCard';
import { AddHabitModal } from './components/AddHabitModal';
import { Dashboard } from './components/Dashboard';
import { Button } from './components/ui/Button';

function App() {
  const [habits, setHabits] = useState<Habit[]>([]);
  const [view, setView] = useState<'dashboard' | 'habits'>('habits');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dailyQuote, setDailyQuote] = useState<string>("");
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  
  // Track the last minute we sent a notification for to avoid duplicate alerts in the same minute
  const lastCheckMinuteRef = useRef<string>("");

  useEffect(() => {
    const load = async () => {
      const stored = getStoredHabits();
      // Recalculate streaks on load just in case dates changed
      const updated = stored.map(h => ({
        ...h,
        streak: calculateStreak(h.logs)
      }));
      setHabits(updated);

      // Fetch motivation
      setIsLoadingQuote(true);
      const quote = await getMotivationalInsight(updated);
      setDailyQuote(quote);
      setIsLoadingQuote(false);
    };
    load();

    // Request notification permission on load if possible, or just rely on user action later
    if (window.Notification && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    saveHabits(habits);
  }, [habits]);

  // Reminder Check Loop
  useEffect(() => {
    const checkReminders = () => {
      if (Notification.permission !== 'granted') return;

      const now = new Date();
      const currentDay = now.getDay(); // 0-6
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const currentTime = `${hours}:${minutes}`;

      // Avoid running multiple times in the same minute
      if (lastCheckMinuteRef.current === currentTime) return;
      lastCheckMinuteRef.current = currentTime;

      habits.forEach(habit => {
        if (habit.reminder?.enabled) {
          if (habit.reminder.days.includes(currentDay) && habit.reminder.time === currentTime) {
            // Check if completed today? Optional. 
            // Usually a reminder is useful even if just to check in, but mostly if not done.
            const todayStr = now.toISOString().split('T')[0];
            if (!habit.logs[todayStr]) {
              new Notification(`Time for ${habit.name}`, {
                body: habit.description || "Stay consistent with your habits!",
                icon: '/favicon.ico' // fallback
              });
            }
          }
        }
      });
    };

    const intervalId = setInterval(checkReminders, 10000); // Check every 10s
    return () => clearInterval(intervalId);
  }, [habits]);

  const addHabit = (data: { 
    name: string; 
    description: string; 
    category: HabitCategory; 
    color: string;
    reminder?: ReminderSettings;
  }) => {
    const newHabit: Habit = {
      id: crypto.randomUUID(),
      ...data,
      icon: 'Circle', // Default
      createdDate: new Date().toISOString(),
      logs: {},
      streak: 0,
      targetDaysPerWeek: 7
    };
    setHabits([...habits, newHabit]);
  };

  const deleteHabit = (id: string) => {
    setHabits(habits.filter(h => h.id !== id));
  };

  const toggleHabit = (id: string, date: string) => {
    setHabits(habits.map(h => {
      if (h.id === id) {
        const newLogs = { ...h.logs };
        if (newLogs[date]) {
          delete newLogs[date];
        } else {
          newLogs[date] = true;
        }
        return {
          ...h,
          logs: newLogs,
          streak: calculateStreak(newLogs)
        };
      }
      return h;
    }));
  };

  return (
    <div className="min-h-screen bg-background text-text font-sans selection:bg-primary/30">
      
      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-background/80 backdrop-blur-md border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-primary to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20">
              Z
            </div>
            <span className="font-bold text-lg tracking-tight hidden sm:block">Zenith Habits</span>
          </div>

          <div className="flex items-center gap-1 bg-surfaceHighlight/50 p-1 rounded-xl border border-white/5">
             <button 
               onClick={() => setView('habits')}
               className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${view === 'habits' ? 'bg-surface shadow text-white' : 'text-muted hover:text-white'}`}
             >
               <List size={16} />
               <span className="hidden sm:inline">Habits</span>
             </button>
             <button 
               onClick={() => setView('dashboard')}
               className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${view === 'dashboard' ? 'bg-surface shadow text-white' : 'text-muted hover:text-white'}`}
             >
               <LayoutGrid size={16} />
               <span className="hidden sm:inline">Insights</span>
             </button>
          </div>

          <Button size="sm" onClick={() => setIsModalOpen(true)}>
            <Plus size={16} className="mr-1" /> New
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-8">
        
        {/* Daily Motivation Banner */}
        <div className="mb-8 relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-primary via-indigo-500 to-emerald-500 rounded-2xl opacity-20 blur group-hover:opacity-30 transition duration-1000"></div>
          <div className="relative bg-surface border border-white/10 rounded-xl p-6 flex gap-4 items-start">
            <div className="bg-background p-2 rounded-lg text-primary">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="text-sm font-bold text-muted uppercase tracking-wide mb-1">Daily AI Coach</h2>
              <p className="text-lg font-medium text-white leading-relaxed">
                {isLoadingQuote ? <span className="animate-pulse bg-white/10 text-transparent rounded">Loading insight...</span> : dailyQuote}
              </p>
            </div>
          </div>
        </div>

        {view === 'habits' ? (
          <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-xl font-semibold">Your Habits</h2>
              <span className="text-sm text-muted">{habits.length} active</span>
            </div>
            
            {habits.length === 0 ? (
               <div className="text-center py-20 border-2 border-dashed border-white/5 rounded-3xl">
                  <p className="text-muted mb-4">No habits tracked yet.</p>
                  <Button onClick={() => setIsModalOpen(true)} variant="secondary">Start your journey</Button>
               </div>
            ) : (
              <div className="grid gap-4">
                {habits.map(habit => (
                  <HabitCard 
                    key={habit.id} 
                    habit={habit} 
                    onToggle={(date) => toggleHabit(habit.id, date)}
                    onDelete={() => deleteHabit(habit.id)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Dashboard habits={habits} />
          </div>
        )}

      </main>

      <AddHabitModal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        onAdd={addHabit} 
      />
    </div>
  );
}

export default App;