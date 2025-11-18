import React, { useState } from 'react';
import { Check, Flame, Activity, Bell } from 'lucide-react';
import { Habit, HabitCategory } from '../types';
import { analyzeHabitPatterns } from '../services/geminiService';

interface HabitCardProps {
  habit: Habit;
  onToggle: (date: string) => void;
  onDelete: () => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({ habit, onToggle, onDelete }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);

  const today = new Date().toISOString().split('T')[0];
  const isCompletedToday = !!habit.logs[today];
  
  const handleAnalyze = async (e: React.MouseEvent) => {
      e.stopPropagation();
      if (analysis) {
          setAnalysis(null); // Toggle off
          return;
      }
      setIsAnalyzing(true);
      const result = await analyzeHabitPatterns(habit);
      setAnalysis(result);
      setIsAnalyzing(false);
  }

  // Calculate weekly progress for mini-chart
  const getLast7Days = () => {
    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      days.push({
        date: dateStr,
        completed: !!habit.logs[dateStr],
        isToday: i === 0
      });
    }
    return days;
  };

  const weekData = getLast7Days();

  // Format 24h time to 12h for display
  const formatTime = (time: string) => {
    const [h, m] = time.split(':');
    const hour = parseInt(h);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${m} ${ampm}`;
  };

  return (
    <div className="bg-surface border border-white/5 rounded-2xl p-4 hover:border-white/10 transition-all group relative overflow-hidden">
      <div className="flex items-start justify-between">
        <div className="flex gap-4 items-center">
          {/* Checkbox Button */}
          <button 
            onClick={() => onToggle(today)}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
              isCompletedToday 
                ? 'bg-gradient-to-br from-emerald-500 to-emerald-700 shadow-lg shadow-emerald-500/25 scale-105' 
                : 'bg-surfaceHighlight border border-white/10 hover:border-primary/50 hover:bg-surfaceHighlight/80'
            }`}
          >
            <Check 
              size={24} 
              className={`transition-transform duration-300 ${isCompletedToday ? 'text-white scale-100' : 'text-zinc-600 scale-0'}`} 
              strokeWidth={3}
            />
          </button>

          <div>
            <h3 className="font-semibold text-white text-lg leading-tight">{habit.name}</h3>
            
            <div className="flex items-center gap-2 mt-0.5">
                <p className="text-muted text-xs">{habit.description || habit.category}</p>
                {habit.reminder?.enabled && (
                    <div className="flex items-center gap-1 text-[10px] bg-white/5 px-1.5 py-0.5 rounded-full text-zinc-400" title="Reminder active">
                        <Bell size={10} />
                        <span>{formatTime(habit.reminder.time)}</span>
                    </div>
                )}
            </div>
            
            <div className="flex items-center gap-3 mt-2">
               <div className={`flex items-center gap-1 text-xs font-medium ${habit.streak > 0 ? 'text-amber-500' : 'text-zinc-500'}`}>
                 <Flame size={12} fill={habit.streak > 0 ? "currentColor" : "none"} />
                 {habit.streak} Day Streak
               </div>
               <button 
                 onClick={handleAnalyze}
                 disabled={isAnalyzing}
                 className="flex items-center gap-1 text-xs font-medium text-primary hover:text-primary/80 transition-colors"
               >
                 <Activity size={12} />
                 {isAnalyzing ? 'Analyzing...' : 'AI Insight'}
               </button>
            </div>
          </div>
        </div>

        {/* Weekly Mini Viz */}
        <div className="hidden sm:flex items-center gap-1">
           {weekData.map((d) => (
             <div 
                key={d.date} 
                className={`w-1.5 rounded-full transition-all ${d.completed ? 'h-6' : 'h-1.5 bg-white/5'} ${d.isToday ? 'ring-1 ring-white/20' : ''}`}
                style={{ backgroundColor: d.completed ? habit.color : undefined }}
                title={d.date}
             />
           ))}
        </div>
      </div>

      {/* AI Analysis Dropdown */}
      {analysis && (
          <div className="mt-4 p-3 bg-primary/5 border border-primary/10 rounded-xl text-sm text-zinc-300 animate-in slide-in-from-top-2">
              <div className="flex justify-between items-start mb-1">
                  <span className="text-primary font-medium text-xs uppercase tracking-wider flex items-center gap-1">
                      <Activity size={10} /> Pattern Analysis
                  </span>
                  <button onClick={() => setAnalysis(null)} className="text-zinc-500 hover:text-white"><X size={12}/></button>
              </div>
              "{analysis}"
          </div>
      )}

      {/* Delete (Visible on hover) */}
      <button 
        onClick={onDelete}
        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 text-zinc-600 hover:text-red-400 transition-all p-2"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/></svg>
      </button>
      
      {/* Right absolute gradient glow based on habit color */}
      <div 
        className="absolute -right-10 -top-10 w-32 h-32 bg-gradient-to-br opacity-5 blur-2xl rounded-full pointer-events-none"
        style={{ from: habit.color, to: 'transparent', backgroundImage: `linear-gradient(to bottom right, ${habit.color}, transparent)` }}
      />
    </div>
  );
};

function X({size}: {size: number}) {
    return <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 18 18"/></svg>
}