import React, { useState } from 'react';
import { X, Sparkles, Plus, Bell } from 'lucide-react';
import { Button } from './ui/Button';
import { getHabitSuggestions } from '../services/geminiService';
import { AIHabitSuggestion, HabitCategory, ReminderSettings } from '../types';

interface AddHabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (habitData: { 
    name: string; 
    description: string; 
    category: HabitCategory; 
    color: string;
    reminder?: ReminderSettings;
  }) => void;
}

const CATEGORIES = Object.values(HabitCategory);
const COLORS = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899'];
const DAYS = [
  { label: 'S', value: 0 },
  { label: 'M', value: 1 },
  { label: 'T', value: 2 },
  { label: 'W', value: 3 },
  { label: 'T', value: 4 },
  { label: 'F', value: 5 },
  { label: 'S', value: 6 },
];

export const AddHabitModal: React.FC<AddHabitModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [mode, setMode] = useState<'manual' | 'ai'>('manual');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<HabitCategory>(HabitCategory.OTHER);
  const [color, setColor] = useState(COLORS[6]);
  
  // Reminder State
  const [reminderEnabled, setReminderEnabled] = useState(false);
  const [reminderTime, setReminderTime] = useState('09:00');
  const [reminderDays, setReminderDays] = useState<number[]>([1, 2, 3, 4, 5]); // Mon-Fri default

  // AI State
  const [goal, setGoal] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<AIHabitSuggestion[]>([]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const reminder: ReminderSettings | undefined = reminderEnabled ? {
      enabled: true,
      time: reminderTime,
      days: reminderDays.sort()
    } : undefined;

    onAdd({ name, description, category, color, reminder });
    resetForm();
    onClose();
  };

  const handleGenerate = async () => {
    if (!goal.trim()) return;
    setIsGenerating(true);
    const results = await getHabitSuggestions(goal);
    setSuggestions(results);
    setIsGenerating(false);
  };

  const acceptSuggestion = (s: AIHabitSuggestion) => {
    setName(s.name);
    setDescription(s.description);
    setCategory(s.category);
    setMode('manual');
    setSuggestions([]);
    setGoal('');
  };

  const toggleDay = (dayValue: number) => {
    if (reminderDays.includes(dayValue)) {
      setReminderDays(reminderDays.filter(d => d !== dayValue));
    } else {
      setReminderDays([...reminderDays, dayValue]);
    }
  };

  const handleReminderToggle = () => {
    if (!reminderEnabled) {
      Notification.requestPermission();
    }
    setReminderEnabled(!reminderEnabled);
  };

  const resetForm = () => {
    setName('');
    setDescription('');
    setCategory(HabitCategory.OTHER);
    setGoal('');
    setSuggestions([]);
    setMode('manual');
    setReminderEnabled(false);
    setReminderTime('09:00');
    setReminderDays([1, 2, 3, 4, 5]);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-surface border border-white/10 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-white/5">
          <h2 className="text-lg font-semibold text-white">New Habit</h2>
          <button onClick={onClose} className="text-muted hover:text-white">
            <X size={20} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex p-1 mx-4 mt-4 bg-surfaceHighlight rounded-lg">
          <button 
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${mode === 'manual' ? 'bg-surface text-white shadow' : 'text-muted hover:text-white'}`}
            onClick={() => setMode('manual')}
          >
            Manual
          </button>
          <button 
            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all flex items-center justify-center gap-2 ${mode === 'ai' ? 'bg-gradient-to-r from-primary/20 to-indigo-500/20 text-primary shadow border border-primary/20' : 'text-muted hover:text-white'}`}
            onClick={() => setMode('ai')}
          >
            <Sparkles size={14} /> AI Assist
          </button>
        </div>

        <div className="p-4 overflow-y-auto custom-scrollbar">
          {mode === 'manual' ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted mb-1">Habit Name</label>
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Read 10 pages"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-muted mb-1">Description (Optional)</label>
                <input 
                  type="text" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Before bed"
                  className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="block text-sm font-medium text-muted mb-1">Category</label>
                    <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value as HabitCategory)}
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary/50 appearance-none"
                    >
                    {CATEGORIES.map(c => <option key={c} value={c} className="bg-surface">{c}</option>)}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium text-muted mb-1">Color</label>
                    <div className="flex items-center h-[42px] bg-black/20 border border-white/10 rounded-xl px-3 gap-2 overflow-x-auto">
                        {COLORS.map(c => (
                            <button
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            className={`flex-shrink-0 w-5 h-5 rounded-full transition-all border-2 ${color === c ? 'border-white scale-110' : 'border-transparent hover:scale-105'}`}
                            style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>
                </div>
              </div>

              {/* Reminder Section */}
              <div className="bg-surfaceHighlight/30 border border-white/5 rounded-xl p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-white font-medium">
                    <Bell size={16} className={reminderEnabled ? "text-primary" : "text-muted"} />
                    <span>Reminders</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleReminderToggle}
                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${reminderEnabled ? 'bg-primary' : 'bg-zinc-700'}`}
                  >
                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${reminderEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>

                {reminderEnabled && (
                  <div className="space-y-3 animate-in fade-in slide-in-from-top-2">
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1.5">Time</label>
                      <input 
                        type="time"
                        value={reminderTime}
                        onChange={(e) => setReminderTime(e.target.value)}
                        className="w-full bg-black/20 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-none focus:ring-2 focus:ring-primary/50"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-xs font-medium text-muted mb-1.5">Days</label>
                      <div className="flex justify-between gap-1">
                        {DAYS.map(day => {
                            const isSelected = reminderDays.includes(day.value);
                            return (
                                <button
                                    key={day.value}
                                    type="button"
                                    onClick={() => toggleDay(day.value)}
                                    className={`w-8 h-8 rounded-full text-xs font-medium transition-all flex items-center justify-center
                                        ${isSelected 
                                            ? 'bg-primary text-white shadow shadow-primary/20' 
                                            : 'bg-black/20 text-zinc-500 hover:bg-white/5 hover:text-zinc-300'
                                        }
                                    `}
                                >
                                    {day.label}
                                </button>
                            );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <Button type="submit" className="w-full mt-4">Create Habit</Button>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-muted mb-1">What is your goal?</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g. Train for a marathon, Learn Spanish"
                    className="flex-1 bg-black/20 border border-white/10 rounded-xl px-3 py-2 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-primary/50"
                    onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                  />
                  <Button onClick={handleGenerate} disabled={!goal || isGenerating} isLoading={isGenerating} variant="secondary">
                    <Sparkles size={16} />
                  </Button>
                </div>
              </div>

              {suggestions.length > 0 && (
                <div className="space-y-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <p className="text-xs font-semibold text-muted uppercase tracking-wider">Suggestions</p>
                  {suggestions.map((s, i) => (
                    <div key={i} className="group bg-surfaceHighlight/50 border border-white/5 rounded-xl p-3 hover:border-primary/30 transition-all cursor-pointer flex items-start justify-between" onClick={() => acceptSuggestion(s)}>
                      <div>
                        <h4 className="text-sm font-medium text-white group-hover:text-primary transition-colors">{s.name}</h4>
                        <p className="text-xs text-muted mt-0.5">{s.description}</p>
                        <span className="inline-block mt-2 text-[10px] px-1.5 py-0.5 rounded bg-white/5 text-zinc-400">{s.reason}</span>
                      </div>
                      <div className="bg-primary/10 p-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity text-primary">
                        <Plus size={14} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
              
              {suggestions.length === 0 && !isGenerating && (
                 <div className="text-center py-8 text-muted text-sm">
                    Enter a goal above and let AI suggest the best habits for you.
                 </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};