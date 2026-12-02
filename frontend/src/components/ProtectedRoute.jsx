import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute({ children, requireAuthor = true }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-editorial-accent border-t-transparent rounded-full animate-spin" />
          <p className="text-xs uppercase tracking-widest text-ink-500 font-medium">Verifying Credentials...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  if (requireAuthor && user?.role !== 'author' && user?.role !== 'admin') {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <div className="bg-white p-8 rounded-2xl border border-stone-200 max-w-md shadow-sm">
          <h2 className="font-serif text-2xl font-bold text-ink-900 mb-2">Author Access Required</h2>
          <p className="text-ink-600 text-sm mb-6 leading-relaxed">
            Your account currently has the <strong className="capitalize">{user?.role}</strong> role. The author dashboard and article editor require an Author or Admin account.
          </p>
          <a
            href="/"
            className="inline-block px-5 py-2.5 bg-ink-900 text-white rounded-lg text-sm font-medium hover:bg-ink-800 transition-colors"
          >
            Return to Homepage
          </a>
        </div>
      </div>
    );
  }

  return children;
}
