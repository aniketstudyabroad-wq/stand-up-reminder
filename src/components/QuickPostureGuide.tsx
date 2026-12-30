import React from 'react';
import { Eye, Shield, Activity, Sparkles } from 'lucide-react';

export const QuickPostureGuide: React.FC = () => {
  const tips = [
    {
      title: '20-20-20 Eye Rule',
      desc: 'Every 20 mins, look at something 20 feet away for 20 seconds.',
      icon: Eye,
    },
    {
      title: 'Desk Height & Elbows',
      desc: 'Keep elbows at a 90° angle, wrists neutral, feet flat on the floor.',
      icon: Activity,
    },
    {
      title: 'Active Micro-Movement',
      desc: 'Shift weight, roll shoulders, and engage your core periodically.',
      icon: Sparkles,
    },
  ];

  return (
    <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3">
      {tips.map((tip, idx) => {
        const Icon = tip.icon;
        return (
          <div
            key={idx}
            className="p-3.5 rounded-xl bg-white/70 border border-stone-200/70 shadow-2xs flex items-start gap-2.5"
          >
            <div className="p-1.5 rounded-lg bg-stone-100 text-stone-700 shrink-0 mt-0.5">
              <Icon className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="text-xs font-semibold text-stone-900">{tip.title}</h4>
              <p className="text-[11px] text-stone-500 leading-normal mt-0.5">{tip.desc}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
