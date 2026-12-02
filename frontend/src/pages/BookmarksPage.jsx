import React, { useState, useEffect } from 'react';
import { Bookmark, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { postService } from '../services/postService';
import ArticleCard from '../components/ArticleCard';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchBookmarks = async () => {
      try {
        const res = await postService.getBookmarkedPosts();
        if (res.success) {
          setBookmarks(res.bookmarks || []);
        }
      } catch (err) {
        console.error('[Bookmarks Error]', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBookmarks();
  }, []);

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="border-b border-stone-200 dark:border-night-700 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Link
                to="/explore"
                className="text-xs font-medium text-ink-500 dark:text-night-400 hover:text-editorial-accent flex items-center gap-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Explore Archive</span>
              </Link>
            </div>
            <h1 className="font-serif font-bold text-3xl text-ink-900 dark:text-night-100 flex items-center gap-2">
              <Bookmark className="w-7 h-7 text-editorial-accent fill-editorial-accent" />
              <span>Saved Reading List</span>
            </h1>
            <p className="text-xs text-ink-500 dark:text-night-400 mt-1">
              Articles and engineering publications you have saved for later reading.
            </p>
          </div>

          <div className="text-xs text-ink-500 dark:text-night-400">
            {bookmarks.length} {bookmarks.length === 1 ? 'Article' : 'Articles'} Saved
          </div>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-xs text-ink-400">Loading your reading list...</div>
        ) : bookmarks.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {bookmarks.map((post) => (
              <ArticleCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="p-12 text-center rounded-2xl bg-white dark:bg-night-850 border border-stone-200 dark:border-night-700 space-y-3">
            <Bookmark className="w-10 h-10 text-stone-300 dark:text-night-600 mx-auto" />
            <h3 className="font-serif text-lg font-bold text-ink-900 dark:text-night-100">
              Your reading list is empty
            </h3>
            <p className="text-xs text-ink-500 dark:text-night-400 max-w-sm mx-auto">
              Save stories as you browse the archive by clicking the "Save" bookmark button on any article page.
            </p>
            <Link
              to="/explore"
              className="inline-block mt-2 px-5 py-2.5 bg-ink-900 dark:bg-editorial-accent text-white rounded-xl text-xs font-semibold uppercase tracking-wider"
            >
              Discover Stories
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
