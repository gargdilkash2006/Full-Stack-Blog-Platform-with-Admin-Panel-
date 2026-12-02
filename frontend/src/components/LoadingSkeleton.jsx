import React from 'react';

export function CardSkeleton() {
  return (
    <div className="bg-white dark:bg-night-850 rounded-xl border border-stone-200/80 dark:border-night-700 overflow-hidden shadow-sm animate-pulse flex flex-col h-full">
      <div className="h-48 bg-stone-200 dark:bg-night-800" />
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="h-4 w-20 bg-stone-200 dark:bg-night-750 rounded mb-3" />
          <div className="h-6 w-5/6 bg-stone-200 dark:bg-night-750 rounded mb-2" />
          <div className="h-4 w-full bg-stone-200 dark:bg-night-750 rounded mb-1" />
          <div className="h-4 w-4/6 bg-stone-200 dark:bg-night-750 rounded mb-4" />
        </div>
        <div className="flex items-center gap-3 pt-4 border-t border-stone-100 dark:border-night-700">
          <div className="w-8 h-8 rounded-full bg-stone-200 dark:bg-night-750" />
          <div className="space-y-1">
            <div className="h-3 w-24 bg-stone-200 dark:bg-night-750 rounded" />
            <div className="h-2.5 w-16 bg-stone-200 dark:bg-night-750 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function GridSkeleton({ count = 6 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <div className="max-w-3xl mx-auto py-12 px-4 animate-pulse">
      <div className="h-4 w-28 bg-stone-200 dark:bg-night-800 rounded mb-4" />
      <div className="h-10 w-full bg-stone-200 dark:bg-night-800 rounded mb-3" />
      <div className="h-10 w-4/5 bg-stone-200 dark:bg-night-800 rounded mb-6" />
      <div className="flex items-center gap-4 mb-8 pb-6 border-b border-stone-200 dark:border-night-700">
        <div className="w-12 h-12 rounded-full bg-stone-200 dark:bg-night-800" />
        <div className="space-y-2">
          <div className="h-4 w-32 bg-stone-200 dark:bg-night-800 rounded" />
          <div className="h-3 w-48 bg-stone-200 dark:bg-night-800 rounded" />
        </div>
      </div>
      <div className="h-80 w-full bg-stone-200 dark:bg-night-800 rounded-xl mb-8" />
      <div className="space-y-4">
        <div className="h-4 w-full bg-stone-200 dark:bg-night-800 rounded" />
        <div className="h-4 w-full bg-stone-200 dark:bg-night-800 rounded" />
        <div className="h-4 w-3/4 bg-stone-200 dark:bg-night-800 rounded" />
        <div className="h-4 w-5/6 bg-stone-200 dark:bg-night-800 rounded" />
      </div>
    </div>
  );
}
