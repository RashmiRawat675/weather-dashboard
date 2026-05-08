import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import toast                               from 'react-hot-toast';
import { authAPI }                         from '../Services/api';
import { useAuth }                         from '../Context/AuthContext';
import AuthLayout                          from '../Component/auth/AuthLayout';
import { Input, PasswordInput, Spinner }   from '../Component/ui';

const Login = () => {
  const navigate  = useNavigate();
  const location  = useLocation();
  const { login } = useAuth();

  const [form, setForm]       = useState({ email: '', password: '' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);

  const setField = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    if (errors[key]) setErrors(p => ({ ...p, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email    = 'Valid email address dein';
    if (!form.password)                       e.password = 'Password required hai';
    setErrors(e);
    return !Object.keys(e).length;
  };

  const handleLogin = async () => {
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await authAPI.login({ email: form.email.trim(), password: form.password });
      toast.success(res.data.message || 'Login ho gaya!');
      login(res.data.token, res.data.user);
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Email ya password galat hai.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <div className="glass-card p-6 sm:p-8 animate-fade-up">
        <div className="mb-7">
          <h2 className="text-xl font-bold text-white">Wapas aaye! 👋</h2>
          <p className="text-sm text-slate-400 mt-1">Apne account mein login karein</p>
        </div>

        <div className="space-y-4">
          <Input
            label="Email address"
            icon="✉️"
            type="email"
            placeholder="rahul@example.com"
            value={form.email}
            onChange={(e) => setField('email', e.target.value)}
            error={errors.email}
            autoFocus
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />

          <PasswordInput
            label="Password"
            placeholder="Apna password"
            value={form.password}
            onChange={(e) => setField('password', e.target.value)}
            error={errors.password}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
          />

          <div className="pt-2">
            <button className="btn-primary" onClick={handleLogin} disabled={loading}>
              {loading
                ? <><Spinner /> <span className="ml-2">Login ho raha hai...</span></>
                : 'Login Karein →'}
            </button>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-white/8" />
          <span className="text-xs text-slate-600">ya</span>
          <div className="flex-1 h-px bg-white/8" />
        </div>

        <p className="text-center text-sm text-slate-500">
          Naya account chahiye?{' '}
          <Link to="/register" className="text-sky-glow hover:text-sky-soft font-semibold transition-colors">
            Register karein
          </Link>
        </p>

        {/* Demo hint */}
        <div className="mt-6 bg-white/3 rounded-xl p-3 border border-white/6">
          <p className="text-xs text-slate-500 text-center">
            Demo ke liye pehle{' '}
            <Link to="/register" className="text-sky-glow hover:underline">register karein</Link>
            {' '}OTP flow ke saath
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;