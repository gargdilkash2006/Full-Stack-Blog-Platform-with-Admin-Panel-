import React from 'react';

/**
 * BookishBackground
 * A subtle, low-opacity, high-elegance decorative background component.
 * Features delicate line-art of open books, stacked volumes, fountain-pen nibs,
 * deckled paper edges, and printed journal motifs.
 *
 * Designed with strict opacity (3% - 6%), pointer-events: none, aria-hidden="true",
 * and zero overflow, ensuring pristine readability and non-intrusive editorial charm.
 */
export default function BookishBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none select-none z-0 overflow-hidden print:hidden"
    >
      {/* 1. Subtle Paper Texture Grid Pattern */}
      <div className="absolute inset-0 bg-editorial-paper-pattern opacity-60" />

      {/* 2. Top-Left: Open Manuscript Book with Deckled Pages */}
      <svg
        className="absolute -top-10 -left-10 w-96 h-96 text-stone-700/6 dark:text-stone-300/4 transform -rotate-12"
        viewBox="0 0 240 240"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Open book spine & binding */}
        <path d="M120 70 C120 70, 120 180, 120 180" />
        <path d="M120 180 C95 174, 55 170, 20 182 L20 72 C55 60, 95 64, 120 70" />
        <path d="M120 180 C145 174, 185 170, 220 182 L220 72 C185 60, 145 64, 120 70" />
        {/* Layered page leaves */}
        <path d="M22 75 C57 63, 95 67, 120 73" opacity="0.6" />
        <path d="M24 78 C59 66, 95 70, 120 76" opacity="0.4" />
        <path d="M218 75 C183 63, 145 67, 120 73" opacity="0.6" />
        <path d="M216 78 C181 66, 145 70, 120 76" opacity="0.4" />
        {/* Faint script lines on pages */}
        <line x1="38" y1="92" x2="102" y2="88" strokeWidth="0.8" opacity="0.4" strokeDasharray="2 3" />
        <line x1="38" y1="104" x2="102" y2="100" strokeWidth="0.8" opacity="0.4" strokeDasharray="3 4" />
        <line x1="38" y1="116" x2="94" y2="112" strokeWidth="0.8" opacity="0.4" strokeDasharray="2 3" />
        <line x1="38" y1="128" x2="100" y2="124" strokeWidth="0.8" opacity="0.4" strokeDasharray="3 3" />
        <line x1="38" y1="140" x2="88" y2="136" strokeWidth="0.8" opacity="0.4" strokeDasharray="2 4" />
        <line x1="138" y1="88" x2="202" y2="92" strokeWidth="0.8" opacity="0.4" strokeDasharray="3 3" />
        <line x1="138" y1="100" x2="202" y2="104" strokeWidth="0.8" opacity="0.4" strokeDasharray="2 4" />
        <line x1="138" y1="112" x2="194" y2="116" strokeWidth="0.8" opacity="0.4" strokeDasharray="3 4" />
        <line x1="138" y1="124" x2="202" y2="128" strokeWidth="0.8" opacity="0.4" strokeDasharray="2 3" />
        <line x1="138" y1="136" x2="188" y2="140" strokeWidth="0.8" opacity="0.4" strokeDasharray="3 3" />
      </svg>

      {/* 3. Top-Right: Classical Quill & Ink Well Motif */}
      <svg
        className="absolute top-16 -right-8 w-72 h-72 text-stone-800/5 dark:text-stone-200/4 transform rotate-6 hidden sm:block"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Feather Quill */}
        <path d="M165 25 C140 35, 110 65, 85 110 C75 128, 68 150, 62 175" />
        <path d="M165 25 C175 45, 160 80, 130 105 C108 123, 90 135, 62 175" opacity="0.6" />
        {/* Feather vanes / ribs */}
        <path d="M142 55 L160 48" opacity="0.5" />
        <path d="M128 72 L150 63" opacity="0.5" />
        <path d="M112 90 L135 80" opacity="0.5" />
        <path d="M98 110 L120 100" opacity="0.5" />
        <path d="M84 130 L104 122" opacity="0.5" />
        <path d="M145 42 L132 52" opacity="0.5" />
        <path d="M130 58 L118 70" opacity="0.5" />
        <path d="M112 78 L100 90" opacity="0.5" />
        <path d="M95 98 L84 112" opacity="0.5" />
        {/* Nib tip */}
        <path d="M62 175 L56 186 L65 183 Z" fill="currentColor" opacity="0.2" />
        {/* Ink droplets / droplet arc */}
        <circle cx="50" cy="192" r="1.5" fill="currentColor" opacity="0.4" />
        <circle cx="42" cy="195" r="1" fill="currentColor" opacity="0.3" />
      </svg>

      {/* 4. Mid-Left: Stack of Antique Bound Volumes */}
      <svg
        className="absolute top-[42%] -left-8 w-80 h-80 text-stone-700/5 dark:text-stone-300/4 transform rotate-3 hidden md:block"
        viewBox="0 0 220 220"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Bottom Book */}
        <path d="M30 170 L170 170 L195 150 L55 150 Z" />
        <path d="M30 170 L30 188 L170 188 L170 170" />
        <path d="M170 188 L195 168 L195 150" />
        {/* Middle Book */}
        <path d="M40 142 L160 142 L182 124 L62 124 Z" />
        <path d="M40 142 L40 158 L160 158 L160 142" />
        <path d="M160 158 L182 140 L182 124" />
        {/* Top Book (Slightly Angled) */}
        <path d="M52 114 L165 120 L184 104 L71 98 Z" />
        <path d="M52 114 L52 128 L165 134 L165 120" />
        <path d="M165 134 L184 118 L184 104" />
        {/* Spine ribs */}
        <line x1="38" y1="174" x2="38" y2="184" opacity="0.6" />
        <line x1="48" y1="146" x2="48" y2="154" opacity="0.6" />
        <line x1="60" y1="118" x2="60" y2="125" opacity="0.6" />
      </svg>

      {/* 5. Mid-Right: Manuscript Sheet with Bookmark Ribbon */}
      <svg
        className="absolute top-[48%] -right-12 w-88 h-88 text-stone-700/5 dark:text-stone-300/4 transform -rotate-6 hidden lg:block"
        viewBox="0 0 240 240"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Manuscript page outline */}
        <rect x="40" y="30" width="140" height="180" rx="3" />
        {/* Folded page corner */}
        <path d="M155 30 L180 55 L155 55 Z" />
        {/* Heading rule */}
        <line x1="58" y1="65" x2="140" y2="65" strokeWidth="1.5" opacity="0.6" />
        {/* Text paragraph lines */}
        <line x1="58" y1="85" x2="162" y2="85" strokeWidth="0.9" opacity="0.4" strokeDasharray="4 3" />
        <line x1="58" y1="98" x2="162" y2="98" strokeWidth="0.9" opacity="0.4" strokeDasharray="3 3" />
        <line x1="58" y1="111" x2="145" y2="111" strokeWidth="0.9" opacity="0.4" strokeDasharray="4 4" />
        <line x1="58" y1="130" x2="162" y2="130" strokeWidth="0.9" opacity="0.4" strokeDasharray="3 3" />
        <line x1="58" y1="143" x2="162" y2="143" strokeWidth="0.9" opacity="0.4" strokeDasharray="4 3" />
        <line x1="58" y1="156" x2="135" y2="156" strokeWidth="0.9" opacity="0.4" strokeDasharray="3 4" />
        {/* Ribbon bookmark hanging down */}
        <path d="M95 30 L95 185 L105 175 L115 185 L115 30" opacity="0.5" />
      </svg>

      {/* 6. Bottom-Left: Printer's Fleuron & Bookend Graphic */}
      <svg
        className="absolute bottom-16 -left-6 w-72 h-72 text-stone-800/5 dark:text-stone-300/4 transform rotate-12 hidden sm:block"
        viewBox="0 0 200 200"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Open Folio */}
        <path d="M100 80 C100 80, 100 160, 100 160" />
        <path d="M100 160 C80 155, 45 152, 25 160 L25 80 C45 72, 80 75, 100 80" />
        <path d="M100 160 C120 155, 155 152, 175 160 L175 80 C155 72, 120 75, 100 80" />
        {/* Editorial ornament / fleuron star */}
        <path d="M100 48 L103 57 L112 60 L103 63 L100 72 L97 63 L88 60 L97 57 Z" opacity="0.5" />
      </svg>

      {/* 7. Bottom-Right: Classical Printing Press & Book Motif */}
      <svg
        className="absolute -bottom-10 -right-10 w-96 h-96 text-stone-700/6 dark:text-stone-300/4 transform -rotate-12"
        viewBox="0 0 240 240"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Large open volume */}
        <path d="M120 165 C85 158, 45 154, 15 166 L15 65 C45 53, 85 57, 120 65" />
        <path d="M120 165 C155 158, 195 154, 225 166 L225 65 C195 53, 155 57, 120 65" />
        <line x1="120" y1="65" x2="120" y2="165" />
        {/* Deckle edge lines */}
        <path d="M18 69 C48 57, 85 61, 120 69" opacity="0.5" />
        <path d="M222 69 C192 57, 155 61, 120 69" opacity="0.5" />
        {/* Heading & text block simulation */}
        <line x1="35" y1="88" x2="100" y2="84" strokeWidth="1" opacity="0.4" strokeDasharray="3 3" />
        <line x1="35" y1="102" x2="95" y2="98" strokeWidth="0.8" opacity="0.3" strokeDasharray="2 3" />
        <line x1="35" y1="116" x2="102" y2="112" strokeWidth="0.8" opacity="0.3" strokeDasharray="3 3" />
        <line x1="138" y1="84" x2="205" y2="88" strokeWidth="1" opacity="0.4" strokeDasharray="3 3" />
        <line x1="138" y1="98" x2="198" y2="102" strokeWidth="0.8" opacity="0.3" strokeDasharray="2 3" />
        <line x1="138" y1="112" x2="205" y2="116" strokeWidth="0.8" opacity="0.3" strokeDasharray="3 3" />
      </svg>
    </div>
  );
}
