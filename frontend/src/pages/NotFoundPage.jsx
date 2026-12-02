import React from 'react';
import { Link } from 'react-router-dom';
import { Feather, ArrowLeft } from 'lucide-react';
export default function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center py-16 px-4 text-center">
      <div className="max-w-md w-full bg-white p-8 sm:p-12 rounded-3xl border border-stone-200/90 shadow-sm space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-stone-100 text-editorial-accent flex items-center justify-center mx-auto mb-2">
          <Feather className="w-6 h-6" />
        </div>
        <span className="text-xs font-mono font-bold uppercase tracking-widest text-ink-400">
          Error 404
        </span>
        <h1 className="font-serif font-bold text-3xl text-ink-900">
          Page Not Found
        </h1>

        <p className="text-xs sm:text-sm text-ink-600 leading-relaxed">
          The essay or dashboard route you are looking for has been moved, removed, or never existed in the ink archive.
        </p>
        
        <div className="pt-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink-900 hover:bg-editorial-accent text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Homepage</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
