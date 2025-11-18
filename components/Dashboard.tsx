import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Habit } from '../types';

interface DashboardProps {
  habits: Habit[];
}

export const Dashboard: React.FC<DashboardProps> = ({ habits }) => {
  // Compute last 30 days completion rate
  const getData = () => {
    const data = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      
      let completedCount = 0;
      habits.forEach(h => {
        if (h.logs[dateStr]) completedCount++;
      });

      data.push({
        name: i % 5 === 0 ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : '',
        completed: completedCount,
        total: habits.length
      });
    }
    return data;
  };

  const data = getData();
  
  // Stats
  const totalHabits = habits.length;
  const activeStreaks = habits.filter(h => h.streak > 0).length;
  const totalCompletions = habits.reduce((acc, h) => acc + Object.keys(h.logs).length, 0);
  
  // Calculate today's completion %
  const today = new Date().toISOString().split('T')[0];
  const todayCompleted = habits.filter(h => h.logs[today]).length;
  const todayPercentage = totalHabits > 0 ? Math.round((todayCompleted / totalHabits) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-surface border border-white/5 p-4 rounded-2xl">
           <p className="text-muted text-xs uppercase tracking-wider mb-1">Today's Focus</p>
           <div className="flex items-baseline gap-2">
             <h3 className="text-2xl font-bold text-white">{todayPercentage}%</h3>
             <span className="text-xs text-emerald-500">Done</span>
           </div>
        </div>
        <div className="bg-surface border border-white/5 p-4 rounded-2xl">
           <p className="text-muted text-xs uppercase tracking-wider mb-1">Active Streaks</p>
           <div className="flex items-baseline gap-2">
             <h3 className="text-2xl font-bold text-white">{activeStreaks}</h3>
             <span className="text-xs text-zinc-500">/ {totalHabits} habits</span>
           </div>
        </div>
        <div className="bg-surface border border-white/5 p-4 rounded-2xl">
           <p className="text-muted text-xs uppercase tracking-wider mb-1">Total Reps</p>
           <h3 className="text-2xl font-bold text-white">{totalCompletions}</h3>
        </div>
        <div className="bg-surface border border-white/5 p-4 rounded-2xl relative overflow-hidden">
           <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent pointer-events-none" />
           <p className="text-muted text-xs uppercase tracking-wider mb-1">Consistency</p>
           <h3 className="text-2xl font-bold text-primary">Premium</h3>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-surface border border-white/5 p-6 rounded-2xl h-80">
        <h3 className="text-lg font-semibold text-white mb-4">30 Day Activity</h3>
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
            <XAxis 
                dataKey="name" 
                stroke="#71717a" 
                tick={{fontSize: 12}} 
                axisLine={false} 
                tickLine={false}
            />
            <YAxis hide />
            <Tooltip 
                contentStyle={{ backgroundColor: '#18181b', border: '1px solid #27272a', borderRadius: '8px' }}
                itemStyle={{ color: '#fafafa' }}
                labelStyle={{ color: '#a1a1aa' }}
            />
            <Area 
                type="monotone" 
                dataKey="completed" 
                stroke="#8b5cf6" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorCompleted)" 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};