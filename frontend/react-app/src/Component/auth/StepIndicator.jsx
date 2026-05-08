import React from 'react';

const steps = [
  { num: 1, label: 'Details'  },
  { num: 2, label: 'OTP'      },
  { num: 3, label: 'Password' },
];

const StepIndicator = ({ current }) => (
  <div className="flex items-center justify-center gap-0 mb-8">
    {steps.map((step, idx) => {
      const done    = current > step.num;
      const active  = current === step.num;
      const future  = current < step.num;

      return (
        <React.Fragment key={step.num}>
          {/* Step circle */}
          <div className="flex flex-col items-center gap-1">
            <div className={`
              w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
              transition-all duration-300
              ${done   ? 'bg-emerald-500 text-white scale-95'         : ''}
              ${active ? 'bg-sky-glow text-night-950 ring-4 ring-sky-glow/20 scale-110' : ''}
              ${future ? 'bg-white/8 text-slate-500'                  : ''}
            `}>
              {done ? '✓' : step.num}
            </div>
            <span className={`text-[10px] font-medium tracking-wider uppercase transition-colors duration-300 ${active ? 'text-sky-glow' : 'text-slate-600'}`}>
              {step.label}
            </span>
          </div>

          {/* Connector */}
          {idx < steps.length - 1 && (
            <div className={`w-12 sm:w-16 h-px mx-1 mb-4 transition-all duration-500 ${current > step.num ? 'bg-emerald-500/60' : 'bg-white/10'}`} />
          )}
        </React.Fragment>
      );
    })}
  </div>
);

export default StepIndicator;