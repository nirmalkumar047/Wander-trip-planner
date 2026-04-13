// src/pages/AuthPage.jsx
import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { Compass, Mail, Lock, User, Eye, EyeOff, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
  const [mode, setMode] = useState(initialMode);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const { login, signup, loginWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();

  const redirect = searchParams.get('redirect') || '/dashboard';

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (resetMode) {
        await resetPassword(form.email);
        toast.success('Password reset email sent!');
        setResetMode(false);
      } else if (mode === 'signup') {
        if (!form.name.trim()) return toast.error('Please enter your name');
        if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
        await signup(form.email, form.password, form.name);
        toast.success(`Welcome, ${form.name}! Let's explore! ✈️`);
        navigate(redirect);
      } else {
        await login(form.email, form.password);
        toast.success('Welcome back, explorer!');
        navigate(redirect);
      }
    } catch (err) {
      const msgs = {
        'auth/user-not-found': 'No account found with this email',
        'auth/wrong-password': 'Incorrect password',
        'auth/email-already-in-use': 'Email already registered',
        'auth/invalid-email': 'Invalid email address',
        'auth/too-many-requests': 'Too many attempts. Try again later.',
      };
      toast.error(msgs[err.code] || err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast.success('Signed in with Google! ✈️');
      navigate(redirect);
    } catch (err) {
      toast.error('Google sign-in failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex animated-gradient">
      <div className="noise-overlay" />

      {/* Left — decorative */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1200&q=80"
          alt=""
          className="absolute inset-0 w-full h-full object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d0d1a] via-[#0d0d1a]/50 to-transparent" />
        <div className="relative z-10 text-center px-12 max-w-lg">
          <div className="font-display text-6xl font-bold text-white mb-4 italic leading-tight">
            The World<br />is Waiting
          </div>
          <p className="text-white/60 text-lg">
            Plan your perfect getaway with smart tools, live data, and beautiful maps.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3">
            {['Paris 🗼', 'Bali 🌴', 'Tokyo ⛩️', 'Santorini 🏛️'].map(d => (
              <div key={d} className="glass rounded-xl px-4 py-2.5 text-sm text-white/70">{d}</div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — form */}
      <div className="w-full lg:w-[480px] flex items-center justify-center p-8 relative z-10">
        <div className="w-full max-w-sm">
          <Link to="/" className="flex items-center gap-2 mb-10">
            <ArrowLeft className="w-4 h-4 text-white/40" />
            <span className="text-white/40 text-sm">Back to home</span>
          </Link>

          <div className="flex items-center gap-2 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sand-400 to-sand-600 flex items-center justify-center">
              <Compass className="w-5 h-5 text-white" />
            </div>
            <span className="font-display font-bold text-xl gradient-text">Wanderlust</span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={resetMode ? 'reset' : mode}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              <h1 className="font-display text-3xl font-bold text-white mb-1">
                {resetMode ? 'Reset Password' : mode === 'login' ? 'Welcome Back' : 'Start Exploring'}
              </h1>
              <p className="text-white/40 text-sm mb-8">
                {resetMode ? "We'll send you a reset link"
                  : mode === 'login' ? 'Sign in to your account'
                  : 'Create your free account'}
              </p>
            </motion.div>
          </AnimatePresence>

          {/* Google Button */}
          {!resetMode && (
            <button
              onClick={handleGoogle}
              disabled={loading}
              className="w-full glass hover:glass-warm border border-white/10 hover:border-sand-500/30 rounded-xl py-3 px-4 flex items-center justify-center gap-3 text-white/80 hover:text-white text-sm font-medium transition-all mb-6"
            >
              <svg width="18" height="18" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Continue with Google
            </button>
          )}

          {!resetMode && (
            <div className="flex items-center gap-4 mb-6">
              <div className="flex-1 h-px bg-white/10" />
              <span className="text-white/30 text-xs">or</span>
              <div className="flex-1 h-px bg-white/10" />
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && !resetMode && (
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  placeholder="Full name"
                  value={form.name}
                  onChange={update('name')}
                  required
                  className="input-field pl-10"
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input
                type="email"
                placeholder="Email address"
                value={form.email}
                onChange={update('email')}
                required
                className="input-field pl-10"
              />
            </div>

            {!resetMode && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="Password"
                  value={form.password}
                  onChange={update('password')}
                  required
                  className="input-field pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            )}

            {mode === 'login' && !resetMode && (
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => setResetMode(true)}
                  className="text-sand-400 text-xs hover:text-sand-300"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-sand-500 hover:bg-sand-600 disabled:opacity-50 text-white py-3 rounded-xl font-semibold transition-all hover:scale-105 animate-pulse-glow mt-2"
            >
              {loading ? 'Loading...'
                : resetMode ? 'Send Reset Email'
                : mode === 'login' ? 'Sign In'
                : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            {resetMode ? (
              <button onClick={() => setResetMode(false)} className="text-sand-400 text-sm hover:text-sand-300">
                ← Back to sign in
              </button>
            ) : (
              <p className="text-white/40 text-sm">
                {mode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                <button
                  onClick={() => setMode(m => m === 'login' ? 'signup' : 'login')}
                  className="text-sand-400 hover:text-sand-300 font-medium"
                >
                  {mode === 'login' ? 'Sign up free' : 'Sign in'}
                </button>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
