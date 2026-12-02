import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Eye, Heart } from 'lucide-react';
import { formatDate } from '../utils/formatDate';

export default function ArticleCard({ post }) {
  if (!post) return null;

  const author = post.authorId || {
    name: 'Inkspire Contributor',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'
  };

  const primaryCategory = post.categories && post.categories.length > 0
    ? post.categories[0]
    : 'Editorial';

  return (
    <article className="group bg-white dark:bg-night-800 rounded-xl border border-stone-200/90 dark:border-night-700 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex flex-col h-full">
      {/* Cover Image */}
      <Link to={`/post/${post.slug}`} className="block relative aspect-[16/10] overflow-hidden bg-stone-100 dark:bg-night-850">
        <img
          src={post.coverUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=800&q=80'}
          alt={post.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />
        <div className="absolute top-3 left-3">
          <span className="inline-block px-2.5 py-1 text-xs font-semibold uppercase tracking-wider bg-white/95 dark:bg-night-900/95 backdrop-blur-sm text-editorial-accent rounded-md shadow-xs border border-stone-200/50 dark:border-night-700">
            {primaryCategory}
          </span>
        </div>
      </Link>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Title */}
          <h3 className="font-serif font-bold text-xl text-ink-900 dark:text-night-100 group-hover:text-editorial-accent dark:group-hover:text-orange-400 transition-colors line-clamp-2 leading-snug mb-2">
            <Link to={`/post/${post.slug}`}>
              {post.title}
            </Link>
          </h3>

          {/* Excerpt */}
          <p className="text-ink-600 dark:text-night-400 text-sm line-clamp-2 leading-relaxed mb-4">
            {post.excerpt}
          </p>
        </div>

        {/* Footer Meta */}
        <div className="pt-4 border-t border-stone-100 dark:border-night-700 flex items-center justify-between text-xs text-ink-500 dark:text-night-400">
          {/* Author info */}
          <div className="flex items-center gap-2.5">
            <img
              src={author.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&q=80'}
              alt={author.name}
              className="w-7 h-7 rounded-full object-cover border border-stone-200 dark:border-night-700"
            />
            <div className="flex flex-col">
              <span className="font-medium text-ink-800 dark:text-night-200 line-clamp-1">{author.name}</span>
              <span>{formatDate(post.publishedAt || post.createdAt)}</span>
            </div>
          </div>

          {/* Read time and stats */}
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1" title="Estimated reading time">
              <Clock className="w-3.5 h-3.5" />
              <span>{post.readingMinutes || 3} min</span>
            </span>
            {post.views > 0 && (
              <span className="flex items-center gap-1 text-ink-400 dark:text-night-500" title="Views">
                <Eye className="w-3.5 h-3.5" />
                <span>{post.views}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
