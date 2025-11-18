export enum HabitCategory {
  HEALTH = 'Health',
  PRODUCTIVITY = 'Productivity',
  MINDFULNESS = 'Mindfulness',
  LEARNING = 'Learning',
  FINANCE = 'Finance',
  OTHER = 'Other',
}

export interface HabitLog {
  date: string; // ISO date string YYYY-MM-DD
  completed: boolean;
  notes?: string;
}

export interface ReminderSettings {
  enabled: boolean;
  time: string; // "14:30" 24h format
  days: number[]; // 0-6, 0 is Sunday
}

export interface Habit {
  id: string;
  name: string;
  description?: string;
  category: HabitCategory;
  icon: string; // Lucide icon name
  color: string; // Hex or Tailwind class
  createdDate: string;
  logs: Record<string, boolean>; // Map of date string to boolean
  streak: number;
  targetDaysPerWeek: number;
  reminder?: ReminderSettings;
}

export interface AIHabitSuggestion {
  name: string;
  description: string;
  category: HabitCategory;
  reason: string;
}

export interface UserStats {
  totalCompletions: number;
  currentStreak: number;
  bestStreak: number;
  completionRate: number;
}