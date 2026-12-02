import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  CheckCircle,
  Clock,
  Eye,
  Heart,
  PenSquare,
  ArrowRight,
  ExternalLink,
  Edit,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { postService } from '../../services/postService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatDate';

export default function DashboardOverview() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    totalPosts: 0,
    publishedCount: 0,
    draftCount: 0,
    totalViews: 0,
    totalLikes: 0
  });
  const [recentPosts, setRecentPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await postService.getAuthorPosts();
        if (data.success) {
          setStats(data.stats);
          setRecentPosts(data.posts.slice(0, 5)); // First 5 recent posts
        }
      } catch (err) {
        console.error('[DashboardOverview Error]', err);
        setError('Failed to fetch author analytics.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statCards = [
    {
      label: 'Total Stories',
      value: stats.totalPosts,
      icon: FileText,
      color: 'text-ink-900',
      bgColor: 'bg-stone-100'
    },
    {
      label: 'Published',
      value: stats.publishedCount,
      icon: CheckCircle,
      color: 'text-emerald-700',
      bgColor: 'bg-emerald-50'
    },
    {
      label: 'Drafts',
      value: stats.draftCount,
      icon: Clock,
      color: 'text-amber-700',
      bgColor: 'bg-amber-50'
    },
    {
      label: 'Total Views',
      value: stats.totalViews.toLocaleString(),
      icon: Eye,
      color: 'text-blue-700',
      bgColor: 'bg-blue-50'
    },
    {
      label: 'Total Likes',
      value: stats.totalLikes,
      icon: Heart,
      color: 'text-red-700',
      bgColor: 'bg-red-50'
    }
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white dark:bg-night-800 p-6 sm:p-8 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-editorial-accent">
            Author Workspace
          </span>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-ink-900 dark:text-night-100 mt-1">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs sm:text-sm text-ink-600 dark:text-night-400 mt-1">
            Here is your publication activity and reader engagement overview.
          </p>
        </div>

        <Link
          to="/dashboard/posts/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs shrink-0"
        >
          <PenSquare className="w-4 h-4" />
          <span>Write New Story</span>
        </Link>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      )}

      {/* Real Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {statCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div
              key={idx}
              className="bg-white dark:bg-night-800 p-5 rounded-2xl border border-stone-200/80 dark:border-night-700 shadow-xs flex flex-col justify-between"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 dark:text-night-400">
                  {card.label}
                </span>
                <div className={`p-2 rounded-lg ${card.bgColor} dark:bg-night-750 ${card.color} dark:text-amber-400`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <div>
                <span className="font-serif font-bold text-2xl sm:text-3xl text-ink-900 dark:text-night-100">
                  {isLoading ? '...' : card.value}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Posts Table Section */}
      <div className="bg-white dark:bg-night-800 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-stone-100 dark:border-night-700 flex items-center justify-between">
          <div>
            <h2 className="font-serif font-bold text-xl text-ink-900 dark:text-night-100">Recent Articles</h2>
            <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">Your latest written essays and drafts</p>
          </div>
          <Link
            to="/dashboard/posts"
            className="text-xs font-semibold uppercase tracking-wider text-editorial-accent hover:text-amber-800 dark:hover:text-orange-400 flex items-center gap-1 transition-colors"
          >
            <span>View All Stories</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-6 h-6 border-2 border-editorial-accent border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <p className="text-xs text-ink-500 dark:text-night-400">Loading articles...</p>
          </div>
        ) : recentPosts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 dark:bg-night-850 border-b border-stone-100 dark:border-night-700 text-[11px] font-bold uppercase tracking-wider text-ink-500 dark:text-night-400">
                <tr>
                  <th className="py-3 px-6">Story</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Views</th>
                  <th className="py-3 px-4">Updated</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-night-700">
                {recentPosts.map((post) => (
                  <tr key={post._id} className="hover:bg-stone-50/70 dark:hover:bg-night-750 transition-colors">
                    {/* Title + Thumbnail */}
                    <td className="py-3.5 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={post.coverUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=120&q=80'}
                          alt={post.title}
                          className="w-10 h-10 rounded-lg object-cover shrink-0 border border-stone-200 dark:border-night-700"
                        />
                        <div className="min-w-0">
                          <p className="font-semibold text-ink-900 dark:text-night-100 truncate max-w-xs sm:max-w-md">
                            {post.title}
                          </p>
                          <p className="text-[11px] text-ink-400 dark:text-night-500 font-mono">
                            /{post.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-3.5 px-4">
                      <span className="text-xs text-ink-600 dark:text-night-300 font-medium">
                        {post.categories?.[0] || 'Technology'}
                      </span>
                    </td>

                    {/* Status Badge */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider ${
                          post.status === 'published'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                        }`}
                      >
                        {post.status}
                      </span>
                    </td>

                    {/* Views */}
                    <td className="py-3.5 px-4 text-xs text-ink-600 dark:text-night-300">
                      {post.views || 0}
                    </td>

                    {/* Updated date */}
                    <td className="py-3.5 px-4 text-xs text-ink-500 dark:text-night-400 whitespace-nowrap">
                      {formatDate(post.updatedAt || post.createdAt)}
                    </td>

                    {/* Action Links */}
                    <td className="py-3.5 px-6 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/dashboard/posts/${post._id}/edit`}
                          className="p-1.5 rounded-lg text-ink-600 dark:text-night-300 hover:text-editorial-accent dark:hover:text-orange-400 hover:bg-stone-100 dark:hover:bg-night-750 transition-colors"
                          title="Edit article"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>
                        {post.status === 'published' && (
                          <Link
                            to={`/post/${post.slug}`}
                            target="_blank"
                            className="p-1.5 rounded-lg text-ink-600 dark:text-night-300 hover:text-ink-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-night-750 transition-colors"
                            title="View public article"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 p-6">
            <FileText className="w-10 h-10 text-stone-300 dark:text-night-600 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-ink-900 dark:text-night-100 mb-1">
              You haven't written any stories yet
            </h3>
            <p className="text-xs text-ink-500 dark:text-night-400 mb-4 max-w-sm mx-auto">
              Ready to share your technical knowledge? Write an essay or save an initial draft in markdown.
            </p>
            <Link
              to="/dashboard/posts/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Write Your First Article</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
