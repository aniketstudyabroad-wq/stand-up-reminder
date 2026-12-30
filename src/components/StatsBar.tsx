import React from 'react';
import { Flame, CheckCircle2, Award, Clock } from 'lucide-react';
import { DayStats } from '../types';

interface StatsBarProps {
  stats: DayStats;
  dailyGoal: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({ stats, dailyGoal }) => {
  const percent = Math.min(100, Math.round((stats.completedBreaks / Math.max(1, dailyGoal)) * 100));

  return (
    <div id="stats-bar-card" className="w-full bg-white rounded-2xl border border-stone-200/80 p-5 shadow-xs">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-amber-50 text-amber-600 border border-amber-200/60">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-stone-900 uppercase tracking-wider">Today's Stand-Up Progress</h3>
            <p className="text-[11px] text-stone-500">
              {stats.completedBreaks} of {dailyGoal} recommended daily breaks
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-semibold">
          <Clock className="w-3.5 h-3.5 text-stone-500" />
          <span>{stats.totalBreakMinutes} mins standing</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-stone-100 h-2.5 rounded-full overflow-hidden p-0.5 border border-stone-200/60">
        <div
          className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>

      <div className="flex items-center justify-between mt-2 text-[11px] text-stone-500 font-medium">
        <span>{percent}% of daily goal</span>
        {percent >= 100 ? (
          <span className="text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Goal reached!
          </span>
        ) : (
          <span>{dailyGoal - stats.completedBreaks} more breaks to go</span>
        )}
      </div>
    </div>
  );
};
