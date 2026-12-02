import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, Filter, Tag, BookOpen, AlertCircle, RefreshCw } from 'lucide-react';
import { postService } from '../services/postService';
import ArticleCard from '../components/ArticleCard';
import { GridSkeleton } from '../components/LoadingSkeleton';

const CATEGORIES = ['All', 'Technology', 'Programming', 'Design', 'Productivity', 'Career'];

const POPULAR_TAGS = [
  'Architecture',
  'Distributed Systems',
  'Node.js',
  'JavaScript',
  'TypeScript',
  'Security',
  'Typography',
  'Leadership',
  'Focus'
];

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const initialSearch = searchParams.get('search') || '';
  const initialCategory = searchParams.get('category') || 'All';
  const initialTag = searchParams.get('tag') || '';

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [activeTag, setActiveTag] = useState(initialTag);

  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState({
    totalPosts: 0,
    totalPages: 1,
    currentPage: 1,
    hasMore: false
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState(null);

  // Sync state when URL params change
  useEffect(() => {
    const qSearch = searchParams.get('search') || '';
    const qCategory = searchParams.get('category') || 'All';
    const qTag = searchParams.get('tag') || '';

    setSearchInput(qSearch);
    setActiveCategory(qCategory);
    setActiveTag(qTag);

    fetchPosts({
      page: 1,
      category: qCategory === 'All' ? '' : qCategory,
      tag: qTag,
      search: qSearch
    });
  }, [searchParams]);

  const fetchPosts = async ({ page = 1, category = activeCategory, tag = activeTag, search = searchInput, append = false } = {}) => {
    if (append) {
      setIsLoadingMore(true);
    } else {
      setIsLoading(true);
    }
    setError(null);

    try {
      const data = await postService.getPosts({
        page,
        limit: 9,
        category: category === 'All' ? '' : category,
        tag,
        search
      });

      if (data.success) {
        if (append) {
          setPosts((prev) => [...prev, ...data.posts]);
        } else {
          setPosts(data.posts);
        }
        setPagination(data.pagination);
      }
    } catch (err) {
      console.error('[ExplorePage] Fetch error:', err);
      setError('Unable to load articles. Please ensure the backend server is reachable.');
    } finally {
      setIsLoading(false);
      setIsLoadingMore(false);
    }
  };

  const updateURLParams = (newParams) => {
    const updated = new URLSearchParams(searchParams);
    Object.entries(newParams).forEach(([key, value]) => {
      if (value && value !== 'All') {
        updated.set(key, value);
      } else {
        updated.delete(key);
      }
    });
    setSearchParams(updated);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateURLParams({ search: searchInput.trim(), category: activeCategory, tag: activeTag });
  };

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat);
    updateURLParams({ search: searchInput.trim(), category: cat, tag: activeTag });
  };

  const handleTagClick = (tag) => {
    const nextTag = activeTag === tag ? '' : tag;
    setActiveTag(nextTag);
    updateURLParams({ search: searchInput.trim(), category: activeCategory, tag: nextTag });
  };

  const handleClearFilters = () => {
    setSearchInput('');
    setActiveCategory('All');
    setActiveTag('');
    setSearchParams(new URLSearchParams());
  };

  const handleLoadMore = () => {
    if (pagination.hasMore && !isLoadingMore) {
      const nextPage = pagination.currentPage + 1;
      fetchPosts({
        page: nextPage,
        category: activeCategory === 'All' ? '' : activeCategory,
        tag: activeTag,
        search: searchInput.trim(),
        append: true
      });
    }
  };

  const hasActiveFilters = !!searchInput || activeCategory !== 'All' || !!activeTag;

  return (
    <div className="py-8 sm:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-3xl mb-8">
          <span className="text-xs font-bold uppercase tracking-widest text-editorial-accent">
            Inkspire Archive
          </span>
          <h1 className="font-serif font-bold text-3xl sm:text-4xl text-ink-900 dark:text-night-100 mt-1 mb-3">
            Explore All Essays & Articles
          </h1>
          <p className="text-ink-600 dark:text-night-300 text-sm sm:text-base leading-relaxed">
            Search our growing repository of published systems engineering, UI architecture, and craftsmanship guides.
          </p>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white dark:bg-night-800 p-5 rounded-2xl border border-stone-200/90 dark:border-night-700 shadow-xs mb-8 space-y-4">
          {/* Search Input Row */}
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search by keywords, titles, or concepts..."
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-stone-50 dark:bg-night-850 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-800 focus:border-editorial-accent transition-all"
              />
              <Search className="w-4 h-4 text-ink-400 dark:text-night-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-400 dark:text-night-400 hover:text-ink-600 dark:hover:text-night-200"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition-colors cursor-pointer shrink-0"
            >
              Search
            </button>
          </form>

          {/* Categories Row */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <span className="text-xs font-medium text-ink-400 dark:text-night-400 flex items-center gap-1 shrink-0 mr-1">
              <Filter className="w-3.5 h-3.5" />
              Category:
            </span>
            {CATEGORIES.map((cat) => {
              const isSelected = activeCategory.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryChange(cat)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-ink-900 dark:bg-editorial-accent text-white font-semibold'
                      : 'bg-stone-100 dark:bg-night-750 text-ink-700 dark:text-night-300 hover:bg-stone-200 dark:hover:bg-night-700'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Tag Pills */}
          <div className="flex items-center gap-1.5 flex-wrap pt-2 border-t border-stone-100 dark:border-night-700">
            <span className="text-xs font-medium text-ink-400 dark:text-night-400 flex items-center gap-1 shrink-0 mr-2">
              <Tag className="w-3 h-3" />
              Tags:
            </span>
            {POPULAR_TAGS.map((tag) => {
              const isSelected = activeTag.toLowerCase() === tag.toLowerCase();
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagClick(tag)}
                  className={`px-2.5 py-0.5 rounded-md text-[11px] transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-editorial-accent text-white font-medium'
                      : 'bg-stone-50 dark:bg-night-850 border border-stone-200 dark:border-night-700 text-ink-600 dark:text-night-300 hover:border-editorial-accent hover:text-editorial-accent'
                  }`}
                >
                  #{tag}
                </button>
              );
            })}
          </div>

          {/* Active Filter Clear Helper */}
          {hasActiveFilters && (
            <div className="pt-2 flex items-center justify-between text-xs text-ink-500 dark:text-night-400">
              <span>
                Filters active: {searchInput && `"${searchInput}"`} {activeCategory !== 'All' && `in ${activeCategory}`} {activeTag && `[#${activeTag}]`}
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-editorial-accent hover:underline font-medium cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>

        {/* Results Counter */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-xs font-medium uppercase tracking-wider text-ink-500 dark:text-night-400">
            Showing {posts.length} of {pagination.totalPosts} published articles
          </p>
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-6 rounded-2xl bg-red-50 border border-red-200 text-center mb-8">
            <AlertCircle className="w-8 h-8 text-red-600 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-red-900 mb-1">Failed to load articles</h3>
            <p className="text-xs text-red-700 mb-4">{error}</p>
            <button
              onClick={() => fetchPosts({ page: 1 })}
              className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white text-xs font-semibold rounded-lg hover:bg-red-700 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry</span>
            </button>
          </div>
        )}

        {/* Post Grid */}
        {isLoading ? (
          <GridSkeleton count={6} />
        ) : posts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {posts.map((post) => (
                <ArticleCard key={post._id} post={post} />
              ))}
            </div>

            {/* Pagination / Load More Button */}
            {pagination.hasMore && (
              <div className="text-center mt-12">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  className="px-6 py-3 bg-white dark:bg-night-800 hover:bg-stone-50 dark:hover:bg-night-750 border border-stone-300 dark:border-night-700 text-ink-800 dark:text-night-200 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs cursor-pointer inline-flex items-center gap-2"
                >
                  {isLoadingMore ? (
                    <>
                      <div className="w-4 h-4 border-2 border-editorial-accent border-t-transparent rounded-full animate-spin" />
                      <span>Loading more stories...</span>
                    </>
                  ) : (
                    <span>Load More Stories ({pagination.totalPosts - posts.length} remaining)</span>
                  )}
                </button>
              </div>
            )}
          </>
        ) : (
          /* Empty State */
          <div className="text-center py-20 bg-white dark:bg-night-800 rounded-2xl border border-stone-200 dark:border-night-700 p-8 max-w-xl mx-auto shadow-xs">
            <BookOpen className="w-12 h-12 text-ink-300 dark:text-night-500 mx-auto mb-4" />
            <h3 className="font-serif text-xl font-bold text-ink-900 dark:text-night-100 mb-2">
              No matching articles found
            </h3>
            <p className="text-sm text-ink-600 dark:text-night-300 mb-6 leading-relaxed">
              We couldn't find any published articles matching your criteria. Try adjusting your search query, selecting another category, or removing tag filters.
            </p>
            <button
              onClick={handleClearFilters}
              className="px-5 py-2.5 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
            >
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
