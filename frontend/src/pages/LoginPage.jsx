import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Feather, Eye, EyeOff, Lock, Mail, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/dashboard';
  const navigate = useNavigate();
  const { login } = useAuth();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errorMessage) setErrorMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setErrorMessage('Please provide both email and password.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await login(formData.email.trim(), formData.password);
      if (data.success) {
        navigate(redirectPath, { replace: true });
      } else {
        setErrorMessage(data.message || 'Login failed. Please check credentials.');
      }
    } catch (err) {
      console.error('[Login Error]', err);
      const msg = err.response?.data?.message || 'Invalid email or password.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Quick fill demo shortcuts for evaluation
  const fillCredentials = (email, password) => {
    setFormData({ email, password });
    setErrorMessage('');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white dark:bg-night-850 p-8 sm:p-10 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-sm">
        {/* Header */}
        <div className="text-center">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-lg bg-ink-900 dark:bg-night-700 text-white flex items-center justify-center">
              <Feather className="w-4 h-4 text-amber-50" />
            </div>
            <span className="font-serif font-bold text-2xl text-ink-900 dark:text-night-100">
              Inkspire<span className="text-editorial-accent">.</span>
            </span>
          </Link>
          <h2 className="font-serif font-bold text-2xl text-ink-900 dark:text-night-100">
            Welcome back to the Studio
          </h2>
          <p className="mt-1 text-xs text-ink-500 dark:text-night-400">
            Enter your credentials to publish and manage articles.
          </p>
        </div>

        {/* Demo Fast-Fill Bar for Evaluation / Professor */}
        <div className="bg-paper-100 dark:bg-night-800 rounded-2xl p-4 border border-stone-200/80 dark:border-night-700 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-800 dark:text-night-200">
            <Sparkles className="w-3.5 h-3.5 text-editorial-accent" />
            <span>Fast-Fill Demo Accounts:</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => fillCredentials('author@inkspire.com', 'Author123!')}
              className="px-2 py-1.5 text-[11px] font-semibold bg-white dark:bg-night-750 hover:bg-stone-50 dark:hover:bg-night-700 border border-stone-300 dark:border-night-600 rounded-lg text-ink-800 dark:text-night-200 transition-colors cursor-pointer"
            >
              Author (Sarah)
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('admin@inkspire.com', 'Admin123!')}
              className="px-2 py-1.5 text-[11px] font-semibold bg-white dark:bg-night-750 hover:bg-stone-50 dark:hover:bg-night-700 border border-stone-300 dark:border-night-600 rounded-lg text-ink-800 dark:text-night-200 transition-colors cursor-pointer"
            >
              Admin (David)
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('reader@inkspire.com', 'Reader123!')}
              className="px-2 py-1.5 text-[11px] font-semibold bg-white dark:bg-night-750 hover:bg-stone-50 dark:hover:bg-night-700 border border-stone-300 dark:border-night-600 rounded-lg text-ink-800 dark:text-night-200 transition-colors cursor-pointer"
            >
              Reader (Maya)
            </button>
          </div>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-red-700 dark:text-red-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="name@inkspire.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
              />
              <Mail className="w-4 h-4 text-ink-400 dark:text-night-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
              />
              <Lock className="w-4 h-4 text-ink-400 dark:text-night-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 dark:text-night-400 hover:text-ink-600 dark:hover:text-night-200 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-6 py-3 px-4 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-amber-800 disabled:opacity-50 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs flex items-center justify-center gap-2 cursor-pointer"
          >
            {isLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-xs text-ink-500 dark:text-night-400">
          New to Inkspire?{' '}
          <Link
            to={`/register?redirect=${encodeURIComponent(redirectPath)}`}
            className="font-semibold text-editorial-accent hover:underline"
          >
            Create an author account
          </Link>
        </p>
      </div>
    </div>
  );
}
