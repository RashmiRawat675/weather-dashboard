import React, { forwardRef } from 'react';

/* ── Input ───────────────────────────────────────────────── */
export const Input = forwardRef(({ label, error, icon, rightElement, className = '', ...props }, ref) => (
  <div className="space-y-1.5">
    {label && (
      <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
        {label}
      </label>
    )}
    <div className="relative">
      {icon && (
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-base pointer-events-none select-none">
          {icon}
        </span>
      )}
      <input
        ref={ref}
        className={`input-base ${icon ? 'pl-10' : ''} ${rightElement ? 'pr-12' : ''} ${error ? 'input-error-state' : ''} ${className}`}
        {...props}
      />
      {rightElement && (
        <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div>
      )}
    </div>
    {error && (
      <p className="text-xs text-red-400 flex items-center gap-1">
        <span>⚠</span> {error}
      </p>
    )}
  </div>
));

/* ── Password Input ──────────────────────────────────────── */
export const PasswordInput = forwardRef(({ label, error, ...props }, ref) => {
  const [show, setShow] = React.useState(false);
  return (
    <Input
      ref={ref}
      label={label}
      error={error}
      icon="🔒"
      type={show ? 'text' : 'password'}
      rightElement={
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          className="text-slate-500 hover:text-slate-300 transition-colors text-sm select-none"
          tabIndex={-1}
        >
          {show ? '🙈' : '👁️'}
        </button>
      }
      {...props}
    />
  );
});

/* ── OTP Input Row ───────────────────────────────────────── */
export const OTPInput = ({ value, onChange }) => {
  const digits = value.split('').concat(Array(6).fill('')).slice(0, 6);

  const handleChange = (val, idx) => {
    if (!/^\d?$/.test(val)) return;
    const arr = [...digits];
    arr[idx] = val;
    onChange(arr.join(''));
    if (val && idx < 5) document.getElementById(`otp-${idx + 1}`)?.focus();
  };

  const handleKeyDown = (e, idx) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      const arr = [...digits]; arr[idx - 1] = '';
      onChange(arr.join(''));
      document.getElementById(`otp-${idx - 1}`)?.focus();
    }
  };

  const handlePaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pasted) { onChange(pasted.padEnd(6, '')); document.getElementById(`otp-${Math.min(pasted.length, 5)}`)?.focus(); }
  };

  return (
    <div className="flex gap-2 sm:gap-3 justify-center">
      {digits.map((d, i) => (
        <input
          key={i}
          id={`otp-${i}`}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={d}
          onChange={(e) => handleChange(e.target.value, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          onPaste={handlePaste}
          autoFocus={i === 0}
          className={`otp-box ${d ? 'border-sky-glow/50 bg-sky-glow/5' : ''}`}
        />
      ))}
    </div>
  );
};

/* ── Password Strength Bar ───────────────────────────────── */
export const StrengthBar = ({ password }) => {
  const calc = (pw) => {
    let s = 0;
    if (pw.length >= 8)         s++;
    if (/[A-Z]/.test(pw))       s++;
    if (/[0-9]/.test(pw))       s++;
    if (/[^A-Za-z0-9]/.test(pw)) s++;
    return s;
  };

  if (!password) return null;
  const score = calc(password);
  const levels = [
    { label: 'Bahut weak', color: 'bg-red-500' },
    { label: 'Weak',       color: 'bg-red-400' },
    { label: 'Okay',       color: 'bg-amber-400' },
    { label: 'Good',       color: 'bg-green-400' },
    { label: 'Strong 💪',  color: 'bg-emerald-400' },
  ];
  const { label, color } = levels[score];

  return (
    <div className="space-y-1.5 mt-1.5">
      <div className="flex gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`strength-segment ${i < score ? color : 'bg-white/10'}`}
          />
        ))}
      </div>
      <p className="text-xs text-slate-400">Password strength: <span className="font-medium text-slate-200">{label}</span></p>
    </div>
  );
};

/* ── Spinner ─────────────────────────────────────────────── */
export const Spinner = ({ light = false, size = 'md' }) => {
  const sizes = { sm: 'w-3.5 h-3.5', md: 'w-[18px] h-[18px]', lg: 'w-6 h-6' };
  return <span className={`spinner ${light ? 'spinner-light' : ''} ${sizes[size]}`} />;
};