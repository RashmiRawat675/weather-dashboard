import React, { useState, useRef } from 'react';
import { Link, useNavigate }        from 'react-router-dom';
import toast                         from 'react-hot-toast';
import { authAPI }                   from '../Services/api';
import { useAuth }                   from '../Context/AuthContext';
import AuthLayout                    from '../Component/auth/AuthLayout';
import StepIndicator                 from '../Component/auth/StepIndicator';
import { Input, PasswordInput, OTPInput, StrengthBar, Spinner } from '../Component/ui/index';

const STEPS = { DETAILS: 1, OTP: 2, PASSWORD: 3 };

/* ── Step 1: User details form ───────────────────────────── */
const DetailsStep = ({ form, errors, onChange, onNext, loading }) => (
  <div className="space-y-4 animate-fade-up">
    <div className="mb-6">
      <h2 className="text-xl font-bold text-white">Account banayein</h2>
      <p className="text-sm text-slate-400 mt-1">Apni basic details enter karein</p>
    </div>

    <Input
      label="Poora naam"
      icon="👤"
      type="text"
      placeholder="Jaise: Rahul Sharma"
      value={form.name}
      onChange={(e) => onChange('name', e.target.value)}
      error={errors.name}
      autoFocus
    />

    <Input
      label="Email address"
      icon="✉️"
      type="email"
      placeholder="rahul@example.com"
      value={form.email}
      onChange={(e) => onChange('email', e.target.value)}
      error={errors.email}
    />

    <Input
      label="Mobile number"
      icon="📱"
      type="tel"
      placeholder="+91 98765 43210"
      value={form.phone}
      onChange={(e) => onChange('phone', e.target.value)}
      error={errors.phone}
    />

    <div className="pt-2">
      <button className="btn-primary" onClick={onNext} disabled={loading}>
        {loading ? <><Spinner /> <span className="ml-2">OTP bhej rahe hain...</span></> : 'OTP Bhejein →'}
      </button>
    </div>

    <p className="text-center text-sm text-slate-500 pt-1">
      Already registered?{' '}
      <Link to="/login" className="text-sky-glow hover:text-sky-soft font-medium transition-colors">
        Login karein
      </Link>
    </p>
  </div>
);

/* ── Step 2: OTP verification ────────────────────────────── */
const OTPStep = ({ phone, otp, onChange, onVerify, onResend, onBack, loading }) => {
  const filled = otp.replace(/\s/g, '').length;

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="mb-2">
        <h2 className="text-xl font-bold text-white">OTP verify karein</h2>
        <p className="text-sm text-slate-400 mt-1">
          6-digit code bheja gaya:{' '}
          <span className="text-sky-glow font-mono font-semibold">{phone}</span>
        </p>
      </div>

      {/* Demo hint box */}
      <div className="bg-amber-glow/8 border border-amber-glow/20 rounded-xl p-3 flex items-start gap-2.5">
        <span className="text-amber-glow text-lg leading-none mt-0.5">🛠️</span>
        <div>
          <p className="text-xs font-semibold text-amber-glow">Dev Mode</p>
          <p className="text-xs text-slate-400 mt-0.5">OTP console mein print ho raha hai. Production mein SMS aayega.</p>
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-xs font-semibold text-slate-400 uppercase tracking-widest">
          Enter OTP
        </label>
        <OTPInput value={otp} onChange={onChange} />
        <p className="text-center text-xs text-slate-500">
          {filled}/6 digits entered
        </p>
      </div>

      <div className="space-y-2 pt-1">
        <button className="btn-primary" onClick={onVerify} disabled={loading || filled < 6}>
          {loading ? <><Spinner /> <span className="ml-2">Verify ho raha hai...</span></> : 'Verify Karein ✓'}
        </button>
        <button className="btn-ghost" onClick={onResend} disabled={loading}>
          OTP dobara bhejein
        </button>
        <button className="btn-ghost" onClick={onBack} disabled={loading}>
          ← Wapas jaein
        </button>
      </div>
    </div>
  );
};

/* ── Step 3: Password creation ───────────────────────────── */
const PasswordStep = ({ form, errors, onChange, onRegister, loading }) => (
  <div className="space-y-4 animate-fade-up">
    <div className="mb-2">
      <h2 className="text-xl font-bold text-white">Password banayein</h2>
      <p className="text-sm text-slate-400 mt-1">Ek strong password set karein</p>
    </div>

    <div className="space-y-1">
      <PasswordInput
        label="Password"
        placeholder="Minimum 8 characters"
        value={form.password}
        onChange={(e) => onChange('password', e.target.value)}
        error={errors.password}
        autoFocus
      />
      <StrengthBar password={form.password} />
    </div>

    <PasswordInput
      label="Password confirm karein"
      placeholder="Password dobara likho"
      value={form.confirmPassword}
      onChange={(e) => onChange('confirmPassword', e.target.value)}
      error={errors.confirmPassword}
    />

    {/* Tips */}
    <div className="bg-white/3 rounded-xl p-3 border border-white/6">
      <p className="text-xs font-semibold text-slate-400 mb-2">Strong password ke liye:</p>
      <ul className="space-y-1">
        {[
          ['8+ characters', form.password.length >= 8],
          ['Ek capital letter (A-Z)', /[A-Z]/.test(form.password)],
          ['Ek number (0-9)', /[0-9]/.test(form.password)],
          ['Ek special character (!@#...)', /[^A-Za-z0-9]/.test(form.password)],
        ].map(([tip, met]) => (
          <li key={tip} className={`text-xs flex items-center gap-2 transition-colors ${met ? 'text-emerald-400' : 'text-slate-500'}`}>
            <span className="text-[10px]">{met ? '✓' : '○'}</span>
            {tip}
          </li>
        ))}
      </ul>
    </div>

    <div className="pt-2">
      <button className="btn-primary" onClick={onRegister} disabled={loading}>
        {loading ? <><Spinner /> <span className="ml-2">Register ho raha hai...</span></> : 'Register Karein 🎉'}
      </button>
    </div>
  </div>
);

/* ── Main Register Page ──────────────────────────────────── */
const Register = () => {
  const navigate  = useNavigate();
  const { login } = useAuth();

  const [step, setStep]       = useState(STEPS.DETAILS);
  const [loading, setLoading] = useState(false);
  const [otp, setOtp]         = useState('');
  const [errors, setErrors]   = useState({});
  const [form, setForm]       = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });

  const setField = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    if (errors[key]) setErrors(p => ({ ...p, [key]: undefined }));
  };

  /* ── Validate step 1 ─────────────────────────────────── */
  const validateDetails = () => {
    const e = {};
    if (!form.name.trim())                                e.name  = 'Naam required hai';
    if (!/^\S+@\S+\.\S+$/.test(form.email))              e.email = 'Valid email address dein';
    if (!/^(\+91)?[6-9]\d{9}$/.test(form.phone.replace(/\s/g, ''))) e.phone = 'Valid Indian mobile number dein';
    setErrors(e);
    return !Object.keys(e).length;
  };

  /* ── Validate step 3 ─────────────────────────────────── */
  const validatePassword = () => {
    const e = {};
    if (form.password.length < 8)                 e.password        = 'Password 8+ characters ka hona chahiye';
    if (form.password !== form.confirmPassword)   e.confirmPassword  = 'Passwords match nahi kar rahe';
    setErrors(e);
    return !Object.keys(e).length;
  };

  /* ── Step 1: Send OTP ────────────────────────────────── */
  const handleSendOTP = async () => {
    if (!validateDetails()) return;
    setLoading(true);
    try {
      const res = await authAPI.sendOTP({ name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() });
      toast.success(res.data.message || 'OTP send to your phone!');
      if (res.data.debug_otp) toast(`Dev OTP: ${res.data.debug_otp}`, { icon: '🔑', duration: 12000 });
      setOtp('');
      setStep(STEPS.OTP);
    } catch (err) {
      toast.error(err.response?.data?.message || 'OTP send nahi hua. Try again.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 2: Verify OTP ──────────────────────────────── */
  const handleVerifyOTP = async () => {
    const entered = otp.replace(/\s/g, '');
    if (entered.length < 6) { toast.error('Poora 6-digit OTP enter karein'); return; }
    setLoading(true);
    try {
      const res = await authAPI.verifyOTP({ phone: form.phone.trim(), otp: entered });
      toast.success(res.data.message || 'OTP verify ho gaya!');
      setStep(STEPS.PASSWORD);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Galat OTP. Dobara try karein.');
      setOtp('');
    } finally {
      setLoading(false);
    }
  };

  /* ── Resend OTP ──────────────────────────────────────── */
  const handleResend = async () => {
    setLoading(true);
    try {
      const res = await authAPI.sendOTP({ name: form.name, email: form.email, phone: form.phone });
      toast.success('Naya OTP bhej diya!');
      if (res.data.debug_otp) toast(`Dev OTP: ${res.data.debug_otp}`, { icon: '🔑', duration: 12000 });
      setOtp('');
    } catch (err) {
      toast.error('Resend nahi hua.');
    } finally {
      setLoading(false);
    }
  };

  /* ── Step 3: Register ────────────────────────────────── */
  const handleRegister = async () => {
    if (!validatePassword()) return;
    setLoading(true);
    try {
      const res = await authAPI.register({
        name: form.name.trim(), email: form.email.trim(),
        phone: form.phone.trim(), password: form.password,
      });
      toast.success(res.data.message || 'Registration ho gaya!');
      login(res.data.token, res.data.user);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration nahi hua. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="glass-card p-6 sm:p-8">
        <StepIndicator current={step} />

        {step === STEPS.DETAILS && (
          <DetailsStep form={form} errors={errors} onChange={setField} onNext={handleSendOTP} loading={loading} />
        )}
        {step === STEPS.OTP && (
          <OTPStep
            phone={form.phone} otp={otp} onChange={setOtp}
            onVerify={handleVerifyOTP} onResend={handleResend}
            onBack={() => setStep(STEPS.DETAILS)} loading={loading}
          />
        )}
        {step === STEPS.PASSWORD && (
          <PasswordStep form={form} errors={errors} onChange={setField} onRegister={handleRegister} loading={loading} />
        )}
      </div>
    </AuthLayout>
  );
};

export default Register;