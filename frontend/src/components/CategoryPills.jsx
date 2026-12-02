import React from 'react';

const CATEGORIES = [
  'All',
  'Technology',
  'Programming',
  'Design',
  'Productivity',
  'Career'
];

export default function CategoryPills({ activeCategory, onSelectCategory }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none py-1">
      {CATEGORIES.map((cat) => {
        const isActive = activeCategory.toLowerCase() === cat.toLowerCase();
        return (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all duration-200 cursor-pointer ${
              isActive
                ? 'bg-ink-900 dark:bg-editorial-accent text-white shadow-xs'
                : 'bg-white dark:bg-night-800 text-ink-600 dark:text-night-300 border border-stone-200/80 dark:border-night-700 hover:bg-stone-50 dark:hover:bg-night-750 hover:border-stone-300 dark:hover:border-night-600'
            }`}
          >
            {cat}
          </button>
        );
      })}
    </div>
  );
}
