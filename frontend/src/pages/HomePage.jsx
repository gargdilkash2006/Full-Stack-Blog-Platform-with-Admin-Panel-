import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Send, TrendingUp, CheckCircle2 } from 'lucide-react';
import { postService } from '../services/postService';
import ArticleCard from '../components/ArticleCard';
import FeaturedPost from '../components/FeaturedPost';
import CategoryPills from '../components/CategoryPills';
import { GridSkeleton } from '../components/LoadingSkeleton';

export default function HomePage() {
  const [featuredPost, setFeaturedPost] = useState(null);
  const [posts, setPosts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [newsletterEmail, setNewsletterEmail] = useState('');

  useEffect(() => {
    const fetchHomeData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // Fetch featured posts and main feed in parallel
        const [featuredRes, postsRes] = await Promise.all([
          postService.getFeaturedPosts(),
          postService.getPosts({ page: 1, limit: 9, category: selectedCategory })
        ]);

        if (featuredRes.success && featuredRes.posts.length > 0) {
          setFeaturedPost(featuredRes.posts[0]);
        }

        if (postsRes.success) {
          setPosts(postsRes.posts);
        }
      } catch (err) {
        console.error('[HomePage] Fetch error:', err);
        setError('Failed to load published articles. Please check your backend connection.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHomeData();
  }, [selectedCategory]);

  const handleNewsletterSubmit = (e) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    }
  };

  return (
    <div className="py-6 sm:py-10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Hero Section */}
        <section className="text-center py-10 sm:py-14 md:py-16 border-b border-stone-200/80 dark:border-night-700 mb-12">
          <h1 className="font-serif font-bold text-4xl sm:text-5xl md:text-6xl text-ink-900 dark:text-night-100 tracking-tight leading-[1.15] max-w-4xl mx-auto mb-6">
            Where deep engineering insight meets <span className="italic text-editorial-accent">editorial elegance</span>.
          </h1>

          <p className="text-base sm:text-lg text-ink-600 dark:text-night-300 max-w-2xl mx-auto leading-relaxed mb-8">
            Curated long-form essays, distributed systems architecture, runtime internals, and design craft for curious practitioners.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/explore"
              className="px-6 py-3 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs flex items-center gap-2"
            >
              <span>Explore All Articles</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/dashboard/posts/new"
              className="px-6 py-3 bg-white dark:bg-night-800 hover:bg-stone-50 dark:hover:bg-night-750 text-ink-800 dark:text-night-200 border border-stone-300/80 dark:border-night-700 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <span>Publish an Essay</span>
            </Link>
          </div>
        </section>

        {/* Featured Story */}
        {!isLoading && featuredPost && (
          <FeaturedPost post={featuredPost} />
        )}

        {/* Category Filter Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 pt-4">
          <div>
            <h2 className="font-serif font-bold text-2xl text-ink-900 dark:text-night-100">
              Latest Stories
            </h2>
            <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
              Thoughtfully written essays organized by technical discipline
            </p>
          </div>

          <CategoryPills
            activeCategory={selectedCategory}
            onSelectCategory={(cat) => setSelectedCategory(cat)}
          />
        </div>

        {/* Error Notification */}
        {error && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm mb-8 text-center">
            {error}
          </div>
        )}

        {/* Stories Grid */}
        {isLoading ? (
          <GridSkeleton count={6} />
        ) : posts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {posts.map((post) => (
              <ArticleCard key={post._id} post={post} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white dark:bg-night-800 rounded-2xl border border-stone-200 dark:border-night-700 p-8">
            <BookOpen className="w-10 h-10 text-ink-400 dark:text-night-500 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-ink-900 dark:text-night-100 mb-1">
              No articles found in this category
            </h3>
            <p className="text-sm text-ink-500 dark:text-night-400 mb-4">
              Try selecting another category or write the first piece.
            </p>
            <button
              onClick={() => setSelectedCategory('All')}
              className="px-4 py-2 text-xs font-semibold uppercase tracking-wider bg-stone-100 dark:bg-night-750 hover:bg-stone-200 dark:hover:bg-night-700 text-ink-800 dark:text-night-200 rounded-lg transition-colors cursor-pointer"
            >
              Reset Filter
            </button>
          </div>
        )}

        {/* Explore More CTA */}
        {posts.length > 0 && (
          <div className="text-center mt-12">
            <Link
              to="/explore"
              className="inline-flex items-center gap-2 px-6 py-3 bg-white dark:bg-night-800 hover:bg-stone-50 dark:hover:bg-night-750 border border-stone-300 dark:border-night-700 text-ink-800 dark:text-night-200 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
            >
              <span>Browse Full Archive & Tags</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Newsletter Section (Visual Element Only as Required) */}
        <section className="mt-20 bg-ink-900 dark:bg-night-850 text-white rounded-3xl p-8 sm:p-12 md:p-16 relative overflow-hidden shadow-lg border border-transparent dark:border-night-700">
          <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
            <span className="text-xs font-bold uppercase tracking-widest text-amber-400">
              Inkspire Dispatch
            </span>
            <h2 className="font-serif font-bold text-3xl sm:text-4xl leading-tight">
              A weekly digest of rigorous software essays.
            </h2>
            <p className="text-stone-300 text-sm sm:text-base leading-relaxed">
              No spam, sponsored clickbait, or superficial summaries. Only deep technical architecture, systems design, and craft delivered directly to your inbox.
            </p>

            {newsletterSubscribed ? (
              <div className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>Thank you! You are on the subscriber preview list.</span>
              </div>
            ) : (
              <form onSubmit={handleNewsletterSubmit} className="pt-2 flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl bg-ink-800 border border-ink-700 text-white placeholder:text-stone-400 text-sm focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="px-6 py-3 bg-editorial-accent hover:bg-amber-700 text-white text-xs font-semibold uppercase tracking-wider rounded-xl transition-colors shrink-0 flex items-center justify-center gap-2 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Subscribe</span>
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
