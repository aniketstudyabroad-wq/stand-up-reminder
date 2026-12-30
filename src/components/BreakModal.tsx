import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  CheckCircle,
  ChevronRight,
  ChevronLeft,
  Sparkles,
  HeartHandshake,
  Clock,
  Volume2,
  X
} from 'lucide-react';
import { StretchTip } from '../types';
import { STRETCH_TIPS } from '../data/stretches';

interface BreakModalProps {
  isOpen: boolean;
  secondsRemaining: number;
  totalSeconds: number;
  onFinishBreak: () => void;
  onPostpone5Min: () => void;
}

export const BreakModal: React.FC<BreakModalProps> = ({
  isOpen,
  secondsRemaining,
  totalSeconds,
  onFinishBreak,
  onPostpone5Min,
}) => {
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  if (!isOpen) return null;

  const currentTip: StretchTip = STRETCH_TIPS[currentTipIndex % STRETCH_TIPS.length];
  const minutes = Math.floor(secondsRemaining / 60);
  const seconds = secondsRemaining % 60;
  const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const handleCompleteWithCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#059669', '#10b981', '#f59e0b', '#3b82f6'],
      });
    } catch {
      // fallback if canvas not available
    }
    onFinishBreak();
  };

  const nextTip = () => {
    setCurrentTipIndex((prev) => (prev + 1) % STRETCH_TIPS.length);
  };

  const prevTip = () => {
    setCurrentTipIndex((prev) => (prev - 1 + STRETCH_TIPS.length) % STRETCH_TIPS.length);
  };

  return (
    <div
      id="break-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/70 backdrop-blur-sm animate-in fade-in duration-200"
    >
      <div
        id="break-modal-card"
        className="w-full max-w-xl bg-white rounded-3xl border border-emerald-200 shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Banner Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-6 text-white text-center relative">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-xs mb-3 shadow-inner">
            <Sparkles className="w-6 h-6 text-emerald-100 animate-spin-slow" />
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Time to Stand Up & Stretch!</h2>
          <p className="text-xs text-emerald-100 mt-1 max-w-md mx-auto">
            Give your eyes, spine, and circulation a revitalizing break.
          </p>

          <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/20 backdrop-blur-xs text-sm font-mono font-semibold">
            <Clock className="w-4 h-4 text-emerald-200" />
            <span>Break Time Remaining: {formattedTime}</span>
          </div>
        </div>

        {/* Stretch Tip Box */}
        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200/60">
              {currentTip.category}
            </span>
            <div className="flex items-center gap-1 text-xs text-stone-400 font-medium">
              <span>Exercise {currentTipIndex + 1} of {STRETCH_TIPS.length}</span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80">
            <h3 className="text-base font-bold text-stone-900 mb-1.5 flex items-center gap-2">
              <span>{currentTip.title}</span>
              <span className="text-xs font-normal text-stone-500">({currentTip.durationSec}s)</span>
            </h3>
            <p className="text-xs text-stone-700 leading-relaxed font-normal">
              {currentTip.instruction}
            </p>
            <div className="mt-2.5 pt-2.5 border-t border-stone-200/60 flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
              <HeartHandshake className="w-3.5 h-3.5 shrink-0" />
              <span>{currentTip.benefit}</span>
            </div>
          </div>

          {/* Stretch Navigation */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={prevTip}
              className="flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 px-2.5 py-1 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Previous Exercise</span>
            </button>
            <button
              type="button"
              onClick={nextTip}
              className="flex items-center gap-1 text-xs text-stone-600 hover:text-stone-900 px-2.5 py-1 rounded-lg hover:bg-stone-100 transition-colors"
            >
              <span>Next Exercise</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="p-6 pt-0 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onPostpone5Min}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 transition-colors text-center"
          >
            Snooze / Sit for 5m
          </button>
          <button
            type="button"
            onClick={handleCompleteWithCelebration}
            className="flex-1 py-3 px-4 rounded-xl text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-1.5"
          >
            <CheckCircle className="w-4 h-4" />
            <span>I Stood Up! Finish Break</span>
          </button>
        </div>
      </div>
    </div>
  );
};
