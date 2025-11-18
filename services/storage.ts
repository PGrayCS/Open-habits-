import { Habit, HabitCategory } from '../types';

const STORAGE_KEY = 'zenith_habits_data';

const INITIAL_HABITS: Habit[] = [
  {
    id: '1',
    name: 'Morning Meditation',
    description: 'Start the day with clarity.',
    category: HabitCategory.MINDFULNESS,
    icon: 'Sun',
    color: '#f59e0b',
    createdDate: new Date().toISOString(),
    logs: {},
    streak: 0,
    targetDaysPerWeek: 7,
  },
  {
    id: '2',
    name: 'Deep Work Session',
    description: '90 minutes of focused work.',
    category: HabitCategory.PRODUCTIVITY,
    icon: 'Briefcase',
    color: '#8b5cf6',
    createdDate: new Date().toISOString(),
    logs: {},
    streak: 0,
    targetDaysPerWeek: 5,
  },
  {
    id: '3',
    name: 'Hydration',
    description: 'Drink 2.5L of water.',
    category: HabitCategory.HEALTH,
    icon: 'Droplets',
    color: '#0ea5e9',
    createdDate: new Date().toISOString(),
    logs: {},
    streak: 0,
    targetDaysPerWeek: 7,
  }
];

export const getStoredHabits = (): Habit[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return INITIAL_HABITS;
    }
    return JSON.parse(stored);
  } catch (e) {
    console.error("Failed to load habits", e);
    return INITIAL_HABITS;
  }
};

export const saveHabits = (habits: Habit[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(habits));
  } catch (e) {
    console.error("Failed to save habits", e);
  }
};

export const calculateStreak = (logs: Record<string, boolean>): number => {
  let streak = 0;
  const today = new Date();
  // check up to 365 days back
  for (let i = 0; i < 365; i++) {
    const d = new Date();
    d.setDate(today.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    
    // If today and not done yet, don't break streak, just continue to check yesterday
    if (i === 0 && !logs[dateStr]) continue; 
    
    if (logs[dateStr]) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
};