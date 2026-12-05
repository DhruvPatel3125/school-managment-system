import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTenantTheme } from '../context/TenantThemeContext';
import {
  Eye, EyeOff, ArrowRight, ArrowLeft, ShieldCheck,
  Check, Info, Mail, Lock, AlertTriangle
} from 'lucide-react';
import logo from '../assets/logo.svg';

const Login = () => {
  const { login, error: authError } = useAuth();
  const { tenant } = useTenantTheme();

  const [email, setEmail]         = useState('');
  const [password, setPassword]   = useState('');
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const [logoError, setLogoError] = useState(false);
  const [showPass, setShowPass]   = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const from     = location.state?.from?.pathname || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    try {
      setLoading(true);
      const user = await login(email, password, tenant?.subdomain);
      if (user.role === 'super_admin') navigate('/super-admin');
      else navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const schoolName = tenant?.schoolName || 'EduCore';
  const panelColor = tenant?.primaryColor || 'var(--color-ink)';

  return (
    <div className="min-h-screen flex antialiased bg-white">

      {/* ═══ LEFT PANEL — Branding ═══ */}
      <div
        className="hidden lg:flex lg:w-[46%] xl:w-[48%] flex-col relative"
        style={{ background: panelColor }}
      >
        <div className="flex flex-col h-full px-12 xl:px-16 py-12">
          {/* Brand */}
          <div className="flex items-center gap-3">
            {tenant?.logoUrl && !logoError ? (
              <>
                <div className="w-10 h-10 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center overflow-hidden">
                  <img
                    src={tenant.logoUrl}
                    alt={schoolName}
                    className="w-full h-full object-cover"
                    onError={() => setLogoError(true)}
                  />
                </div>
                <span className="font-semibold text-[15px] text-white leading-none tracking-tight">
                  {schoolName}
                </span>
              </>
            ) : (
              <img src={logo} alt="EduCore" className="h-8 brightness-[10] opacity-90" />
            )}
          </div>

          {/* Central content */}
          <div className="flex-1 flex flex-col justify-center max-w-md">
            <p className="eyebrow mb-5" style={{ color: 'var(--color-brand-light)' }}>
              {tenant ? 'School portal' : 'Platform access'}
            </p>
            <h1 className="font-display text-white leading-[1.08] tracking-tight text-[clamp(2.4rem,3.6vw,3.4rem)] mb-5">
              Welcome back{tenant && (
                <>
                  .<br />
                  <span className="text-white/60 text-[0.68em]">{schoolName}</span>
                </>
              )}
            </h1>
            <p className="text-[15px] leading-relaxed text-white/55 mb-10 max-w-sm">
              Access your dashboard — students, attendance, fees, homework and more, from one place.
            </p>

            <ul className="space-y-3.5">
              {[
                'Student attendance & performance tracking',
                'Online fee payments with instant receipts',
                'Homework, exams & results management',
                'Secure role-based access for all users',
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="w-5 h-5 rounded-md bg-white/10 border border-white/10 flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 text-white/80" />
                  </span>
                  <span className="text-sm text-white/65">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Security note */}
          <div className="flex items-center gap-3 pt-6 border-t border-white/10">
            <ShieldCheck className="w-4.5 h-4.5 text-white/50 shrink-0" />
            <p className="text-xs text-white/45 leading-relaxed">
              <span className="text-white/75 font-medium">Enterprise-grade security.</span>{' '}
              JWT authentication · HTTPS encrypted · Role-based access control
            </p>
          </div>
        </div>
      </div>

      {/* ═══ RIGHT PANEL — Form ═══ */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 bg-white">
        <div className="w-full max-w-[400px]">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center justify-center mb-10">
            <img src={logo} alt="EduCore" className="h-8" />
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-slate-500 hover:text-slate-900 transition-colors mb-10"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to EduCore.app
          </Link>

          <div className="mb-8">
            <h2 className="font-display text-[2rem] leading-tight tracking-tight text-ink mb-2">
              Sign in to your portal.
            </h2>
            <p className="text-sm text-slate-500">
              Accessing <span className="font-semibold text-slate-800">{schoolName}</span>
            </p>
          </div>

          {/* Demo credentials */}
          <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
            <p className="text-xs font-semibold text-slate-700 flex items-center gap-1.5 mb-2">
              <Info className="w-3.5 h-3.5 text-brand" />
              Demo credentials
            </p>
            <ul className="space-y-1 text-xs text-slate-500">
              <li><span className="font-semibold text-slate-700">Super Admin:</span> admin@educore.app / Password123</li>
              <li><span className="font-semibold text-slate-700">School Admin:</span> admin@schoola.com / Password123</li>
              <li><span className="font-semibold text-slate-700">Teacher:</span> teacher@schoolb.com / Password123</li>
            </ul>
          </div>

          {/* Error alert */}
          {(error || authError) && (
            <div className="alert alert-error mb-5">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-px" />
              <span>{error || authError}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label htmlFor="login-email" className="label">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  placeholder="you@school.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  disabled={loading}
                  className="input input-icon"
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-baseline">
                <label htmlFor="login-password" className="label">Password</label>
                <a
                  href="#"
                  onClick={e => e.preventDefault()}
                  className="text-xs font-medium text-brand hover:text-brand-hover transition-colors"
                >
                  Forgot password?
                </a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  disabled={loading}
                  className="input input-icon pr-11"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass(p => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit — tenant brand colour */}
            <button
              type="submit"
              disabled={loading}
              className="btn btn-lg w-full text-white"
              style={{ background: panelColor }}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in to dashboard
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 pt-6 border-t border-slate-100 text-center text-xs text-slate-400">
            Protected by <span className="font-semibold text-slate-600">EduCore Security</span> · All sessions are encrypted
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
