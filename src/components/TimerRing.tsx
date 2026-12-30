import React from 'react';
import { Play, Pause, RotateCcw, FastForward, Plus, Sparkles, Coffee, UserCheck } from 'lucide-react';
import { TimerMode } from '../types';

interface TimerRingProps {
  mode: TimerMode;
  secondsRemaining: number;
  totalSeconds: number;
  isRunning: boolean;
  onTogglePlay: () => void;
  onReset: () => void;
  onSkip: () => void;
  onAddMinutes: (minutes: number) => void;
  onTakeBreakNow: () => void;
}

export const TimerRing: React.FC<TimerRingProps> = ({
  mode,
  secondsRemaining,
  totalSeconds,
  isRunning,
  onTogglePlay,
  onReset,
  onSkip,
  onAddMinutes,
  onTakeBreakNow,
}) => {
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progressFraction = totalSeconds > 0 ? (totalSeconds - secondsRemaining) / totalSeconds : 0;
  const progressPercent = Math.min(100, Math.max(0, progressFraction * 100));

  // Circular SVG calculations
  const size = 300;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (progressPercent / 100) * circumference;

  const isWork = mode === 'work';
  const ringColor = isWork ? '#d97706' : '#059669'; // Amber-600 vs Emerald-600
  const ringBgColor = isWork ? '#fef3c7' : '#d1fae5'; // Amber-100 vs Emerald-100

  return (
    <div id="timer-card" className="w-full flex flex-col items-center justify-center p-8 bg-white rounded-3xl border border-stone-200/80 shadow-xs relative">
      {/* Mode Status Pill */}
      <div className="flex items-center justify-center mb-6">
        <div
          id="timer-mode-indicator"
          className={`flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all shadow-2xs ${
            isWork
              ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
              : 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isRunning ? (isWork ? 'bg-amber-500 animate-ping' : 'bg-emerald-500 animate-ping') : 'bg-stone-400'
            }`}
          />
          <span>{isWork ? 'Focus & Work Session' : '🌿 Stand Up & Move'}</span>
        </div>
      </div>

      {/* Circular SVG Ring & Time Display */}
      <div className="relative flex items-center justify-center my-2 select-none">
        <svg
          width={size}
          height={size}
          className="transform -rotate-90 drop-shadow-xs"
        >
          {/* Background track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={ringBgColor}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeLinecap="round"
          />
          {/* Active progress stroke */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={ringColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-300 ease-linear"
          />
        </svg>

        {/* Center Content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4">
          <span
            id="timer-countdown-text"
            className="text-6xl font-bold font-mono tracking-tight text-stone-900 leading-none drop-shadow-2xs"
          >
            {formattedTime}
          </span>
          <span className="text-xs font-medium text-stone-500 mt-2.5">
            {isWork ? 'Until next stand-up break' : 'Remaining stretch time'}
          </span>

          {/* Quick inline status */}
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-stone-400 font-medium">
            <span>{Math.round(progressPercent)}% elapsed</span>
          </div>
        </div>
      </div>

      {/* Main Action Controls */}
      <div className="flex items-center gap-3 mt-6">
        {/* Reset button */}
        <button
          id="btn-timer-reset"
          type="button"
          onClick={onReset}
          title="Reset timer to beginning"
          className="p-3 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors shadow-2xs"
          aria-label="Reset Timer"
        >
          <RotateCcw className="w-5 h-5" />
        </button>

        {/* Primary Play/Pause Button */}
        <button
          id="btn-timer-toggle-play"
          type="button"
          onClick={onTogglePlay}
          className={`flex items-center justify-center gap-2 px-8 py-3.5 rounded-2xl text-white font-semibold text-base transition-all shadow-md active:scale-98 ${
            isWork
              ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
              : 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/20'
          }`}
          aria-label={isRunning ? 'Pause Timer' : 'Start Timer'}
        >
          {isRunning ? (
            <>
              <Pause className="w-5 h-5 fill-current" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current" />
              <span>{secondsRemaining === totalSeconds ? 'Start' : 'Resume'}</span>
            </>
          )}
        </button>

        {/* Skip / Next Mode button */}
        <button
          id="btn-timer-skip"
          type="button"
          onClick={onSkip}
          title={isWork ? 'Skip directly to break' : 'End break and resume work'}
          className="p-3 rounded-2xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors shadow-2xs"
          aria-label="Skip to next session"
        >
          <FastForward className="w-5 h-5" />
        </button>
      </div>

      {/* Quick Adjust Buttons */}
      <div className="flex items-center flex-wrap justify-center gap-2 mt-5 pt-5 border-t border-stone-100 w-full max-w-sm">
        <button
          id="btn-add-1m"
          type="button"
          onClick={() => onAddMinutes(1)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 text-xs font-medium transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>1 min</span>
        </button>
        <button
          id="btn-add-5m"
          type="button"
          onClick={() => onAddMinutes(5)}
          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-50 hover:bg-stone-100 border border-stone-200 text-stone-600 text-xs font-medium transition-colors"
        >
          <Plus className="w-3 h-3" />
          <span>5 min</span>
        </button>

        {isWork && (
          <button
            id="btn-take-break-now"
            type="button"
            onClick={onTakeBreakNow}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800 text-xs font-semibold transition-colors"
          >
            <Coffee className="w-3.5 h-3.5 text-emerald-600" />
            <span>Stand Up Now</span>
          </button>
        )}
      </div>
    </div>
  );
};
