import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Feather, Eye, EyeOff, Lock, Mail, User, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const redirectPath = searchParams.get('redirect') || '/dashboard';
  const navigate = useNavigate();
  const { register } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'author'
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

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      setErrorMessage('Please fill in all required fields.');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long.');
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match. Please re-enter.');
      return;
    }

    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role
      });

      if (data.success) {
        navigate(redirectPath, { replace: true });
      } else {
        setErrorMessage(data.message || 'Registration failed.');
      }
    } catch (err) {
      console.error('[Register Error]', err);
      const msg = err.response?.data?.message || 'Could not complete registration. Please try another email.';
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-night-850 p-8 sm:p-10 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-sm">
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
            Join the Inkspire Community
          </h2>
          <p className="mt-1 text-xs text-ink-500 dark:text-night-400">
            Create an author profile to publish deep technical essays.
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 flex items-start gap-2.5 text-red-700 dark:text-red-300 text-xs">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Register Form */}
        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1.5">
              Full Name
            </label>
            <div className="relative">
              <input
                name="name"
                type="text"
                required
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Sarah Jenkins"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
              />
              <User className="w-4 h-4 text-ink-400 dark:text-night-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="sarah@example.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
              />
              <Mail className="w-4 h-4 text-ink-400 dark:text-night-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Min 6 chars"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
                />
                <Lock className="w-3.5 h-3.5 text-ink-400 dark:text-night-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1.5">
                Confirm
              </label>
              <div className="relative">
                <input
                  name="confirmPassword"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat"
                  className="w-full pl-9 pr-3 py-2.5 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
                />
                <ShieldCheck className="w-3.5 h-3.5 text-ink-400 dark:text-night-400 absolute left-3 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-ink-500 dark:text-night-400 pt-1">
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-ink-600 dark:text-night-300 hover:text-ink-900 dark:hover:text-night-100 inline-flex items-center gap-1 cursor-pointer"
            >
              {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span>{showPassword ? 'Hide passwords' : 'Show passwords'}</span>
            </button>
          </div>

          {/* Account Role Choice */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1.5">
              Intended Account Role
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label
                className={`flex items-center justify-center p-3 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                  formData.role === 'author'
                    ? 'border-editorial-accent bg-orange-50 dark:bg-editorial-accent/15 text-editorial-accent font-semibold'
                    : 'border-stone-200 dark:border-night-700 bg-stone-50 dark:bg-night-800 text-ink-600 dark:text-night-300 hover:bg-stone-100 dark:hover:bg-night-750'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="author"
                  checked={formData.role === 'author'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span>Author (Publish stories)</span>
              </label>

              <label
                className={`flex items-center justify-center p-3 rounded-xl border text-xs font-medium cursor-pointer transition-all ${
                  formData.role === 'reader'
                    ? 'border-editorial-accent bg-orange-50 dark:bg-editorial-accent/15 text-editorial-accent font-semibold'
                    : 'border-stone-200 dark:border-night-700 bg-stone-50 dark:bg-night-800 text-ink-600 dark:text-night-300 hover:bg-stone-100 dark:hover:bg-night-750'
                }`}
              >
                <input
                  type="radio"
                  name="role"
                  value="reader"
                  checked={formData.role === 'reader'}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span>Reader (Read & comment)</span>
              </label>
            </div>
            <p className="text-[11px] text-ink-400 dark:text-night-400 mt-1">
              *Administrator roles can only be granted by existing platform administrators.
            </p>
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
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer Link */}
        <p className="text-center text-xs text-ink-500 dark:text-night-400">
          Already have an account?{' '}
          <Link
            to={`/login?redirect=${encodeURIComponent(redirectPath)}`}
            className="font-semibold text-editorial-accent hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
