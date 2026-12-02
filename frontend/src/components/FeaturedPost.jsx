import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, ArrowRight } from 'lucide-react';
import { formatDate } from '../utils/formatDate';

export default function FeaturedPost({ post }) {
  if (!post) return null;

  const author = post.authorId || {
    name: 'Editorial Staff',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'
  };

  const primaryCategory = post.categories && post.categories.length > 0
    ? post.categories[0]
    : 'Featured Essay';

  return (
    <section className="mb-14">
      <div className="bg-white dark:bg-night-800 rounded-2xl border border-stone-200/90 dark:border-night-700 overflow-hidden shadow-xs hover:shadow-md transition-shadow grid grid-cols-1 lg:grid-cols-12 gap-0">
        {/* Cover Image */}
        <Link
          to={`/post/${post.slug}`}
          className="lg:col-span-7 relative aspect-[16/10] lg:aspect-auto overflow-hidden bg-stone-100 dark:bg-night-850 group"
        >
          <img
            src={post.coverUrl || 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80'}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out min-h-[300px] lg:min-h-[420px]"
          />
          <div className="absolute top-4 left-4">
            <span className="inline-block px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-editorial-accent text-white rounded-md shadow-sm">
              Featured Story
            </span>
          </div>
        </Link>

        {/* Content Box */}
        <div className="lg:col-span-5 p-6 lg:p-10 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-semibold tracking-wider uppercase text-editorial-accent">
                {primaryCategory}
              </span>
              <span className="text-stone-300 dark:text-night-600">•</span>
              <span className="text-xs text-ink-500 dark:text-night-400 flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {post.readingMinutes || 4} min read
              </span>
            </div>

            <h2 className="font-serif font-bold text-2xl lg:text-3xl text-ink-900 dark:text-night-100 leading-tight mb-4 hover:text-editorial-accent dark:hover:text-orange-400 transition-colors">
              <Link to={`/post/${post.slug}`}>
                {post.title}
              </Link>
            </h2>

            <p className="text-ink-600 dark:text-night-300 leading-relaxed mb-6 line-clamp-3">
              {post.excerpt}
            </p>
          </div>

          <div className="pt-6 border-t border-stone-100 dark:border-night-700 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img
                src={author.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                alt={author.name}
                className="w-9 h-9 rounded-full object-cover border border-stone-200 dark:border-night-700"
              />
              <div>
                <p className="text-sm font-medium text-ink-900 dark:text-night-100">{author.name}</p>
                <p className="text-xs text-ink-500 dark:text-night-400">{formatDate(post.publishedAt || post.createdAt)}</p>
              </div>
            </div>

            <Link
              to={`/post/${post.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-editorial-accent hover:text-amber-800 dark:hover:text-orange-400 transition-colors"
            >
              <span>Read Story</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
