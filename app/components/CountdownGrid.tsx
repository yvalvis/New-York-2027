import React from 'react';
import type { CountdownState } from '../types';

interface CountdownGridProps {
  countdown: CountdownState;
  showSeconds?: boolean;
}

export function CountdownGrid({
  countdown,
  showSeconds = true,
}: CountdownGridProps) {
  const units = [
    { val: countdown.days, label: 'ΗΜΕΡΕΣ' },
    { val: countdown.hours, label: 'ΩΡΕΣ' },
    { val: countdown.mins, label: 'ΛΕΠΤΑ' },
    ...(showSeconds ? [{ val: countdown.secs, label: 'ΔΕΥΤ.' }] : []),
  ];

  return (
    <div className="flex flex-wrap gap-2.5 sm:gap-3">
      {units.map((unit) => (
        <div
          key={unit.label}
          className="min-w-[66px] sm:min-w-[78px] rounded-2xl border border-white/15 bg-slate-950/60 px-3.5 py-3 text-center shadow-lg backdrop-blur-xl"
        >
          <div className="font-mono text-2xl sm:text-3xl font-extrabold tracking-tight text-amber-300">
            {String(unit.val).padStart(2, '0')}
          </div>
          <div className="mt-1 text-[10px] font-bold tracking-[0.16em] text-slate-300">
            {unit.label}
          </div>
        </div>
      ))}
    </div>
  );
}
