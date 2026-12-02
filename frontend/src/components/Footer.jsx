import React from 'react';
import { Link } from 'react-router-dom';
import { Feather, Github, Twitter, Linkedin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-paper-200 dark:bg-night-950 border-t border-stone-200/90 dark:border-night-700 text-ink-700 dark:text-night-300 pt-16 pb-12 mt-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-stone-300/70 dark:border-night-700">
          {/* Brand Manifesto */}
          <div className="md:col-span-7 space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-ink-900 dark:bg-editorial-accent text-white flex items-center justify-center shadow-xs">
                <Feather className="w-4 h-4 text-amber-50" />
              </div>
              <span className="font-serif font-bold text-2xl tracking-tight text-ink-900 dark:text-night-100">
                Inkspire<span className="text-editorial-accent">.</span>
              </span>
            </Link>
            <p className="text-sm text-ink-600 dark:text-night-400 leading-relaxed max-w-md">
              An editorial publishing platform designed for engineers, systems architects, and craftspeople to share thoughtful essays without algorithmic noise.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white dark:bg-night-800 border border-stone-200 dark:border-night-700 flex items-center justify-center text-ink-600 dark:text-night-300 hover:text-editorial-accent dark:hover:text-orange-400 hover:border-editorial-accent transition-colors"
                aria-label="GitHub repository"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white dark:bg-night-800 border border-stone-200 dark:border-night-700 flex items-center justify-center text-ink-600 dark:text-night-300 hover:text-editorial-accent dark:hover:text-orange-400 hover:border-editorial-accent transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="w-8 h-8 rounded-full bg-white dark:bg-night-800 border border-stone-200 dark:border-night-700 flex items-center justify-center text-ink-600 dark:text-night-300 hover:text-editorial-accent dark:hover:text-orange-400 hover:border-editorial-accent transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Categories */}
          <div className="md:col-span-5 md:pl-8 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-ink-900 dark:text-night-100 font-sans">
              Editorial Categories
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-ink-600 dark:text-night-400">
              <div>
                <Link to="/explore?category=Technology" className="hover:text-editorial-accent transition-colors block py-0.5">
                  Technology & Systems
                </Link>
              </div>
              <div>
                <Link to="/explore?category=Programming" className="hover:text-editorial-accent transition-colors block py-0.5">
                  Programming & Runtimes
                </Link>
              </div>
              <div>
                <Link to="/explore?category=Design" className="hover:text-editorial-accent transition-colors block py-0.5">
                  Design & Typography
                </Link>
              </div>
              <div>
                <Link to="/explore?category=Productivity" className="hover:text-editorial-accent transition-colors block py-0.5">
                  Deep Work & Habits
                </Link>
              </div>
              <div className="sm:col-span-2">
                <Link to="/explore?category=Career" className="hover:text-editorial-accent transition-colors block py-0.5">
                  Engineering Leadership
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-ink-500 dark:text-night-400 gap-4">
          <p>© {new Date().getFullYear()} Inkspire Platform. All rights reserved.</p>
          <p className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-editorial-accent fill-editorial-accent" />
            <span>for academic excellence & professional engineering</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
