import React, { useMemo } from 'react';
import { AlignLeft } from 'lucide-react';

export default function TableOfContents({ content }) {
  const headings = useMemo(() => {
    if (!content) return [];

    const lines = content.split('\n');
    const extracted = [];

    for (const line of lines) {
      const h2Match = line.match(/^##\s+(.+)$/);
      const h3Match = line.match(/^###\s+(.+)$/);

      if (h2Match) {
        const text = h2Match[1].trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        extracted.push({ level: 2, text, id });
      } else if (h3Match) {
        const text = h3Match[1].trim();
        const id = text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        extracted.push({ level: 3, text, id });
      }
    }

    return extracted;
  }, [content]);

  if (headings.length === 0) return null;

  return (
    <div className="bg-paper-50 dark:bg-night-850 rounded-xl p-5 border border-stone-200/80 dark:border-night-700 mb-8">
      <div className="flex items-center gap-2 text-ink-700 dark:text-night-300 font-semibold text-xs tracking-wider uppercase mb-3">
        <AlignLeft className="w-4 h-4 text-editorial-accent" />
        <span>Table of Contents</span>
      </div>
      <ul className="space-y-2 text-sm">
        {headings.map((heading, index) => (
          <li
            key={index}
            className={`${heading.level === 3 ? 'ml-4 list-disc text-ink-500 dark:text-night-400' : 'font-medium text-ink-800 dark:text-night-200'}`}
          >
            <a
              href={`#${heading.id}`}
              className="hover:text-editorial-accent dark:hover:text-orange-400 transition-colors block py-0.5"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
