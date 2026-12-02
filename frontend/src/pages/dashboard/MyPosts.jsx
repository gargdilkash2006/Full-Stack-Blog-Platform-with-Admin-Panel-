import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PenSquare,
  Search,
  Filter,
  Edit,
  Trash2,
  ExternalLink,
  Eye,
  Heart,
  Clock,
  AlertCircle
} from 'lucide-react';
import { postService } from '../../services/postService';
import { formatDate } from '../../utils/formatDate';
import ConfirmModal from '../../components/ConfirmModal';

export default function MyPosts() {
  const [posts, setPosts] = useState([]);
  const [filteredPosts, setFilteredPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Deletion modal state
  const [postToDelete, setPostToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteSuccessMsg, setDeleteSuccessMsg] = useState('');

  const fetchMyPosts = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await postService.getAuthorPosts();
      if (data.success) {
        setPosts(data.posts);
      }
    } catch (err) {
      console.error('[MyPosts Fetch Error]', err);
      setError('Could not retrieve author articles.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchMyPosts();
  }, []);

  // Filter posts based on search query and status tab
  useEffect(() => {
    let result = [...posts];

    if (statusFilter !== 'all') {
      result = result.filter(p => p.status === statusFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        p => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
      );
    }

    setFilteredPosts(result);
  }, [posts, statusFilter, searchQuery]);

  const handleDeleteConfirm = async () => {
    if (!postToDelete) return;
    setIsDeleting(true);

    try {
      const res = await postService.deletePost(postToDelete._id);
      if (res.success) {
        setPosts(prev => prev.filter(p => p._id !== postToDelete._id));
        setDeleteSuccessMsg(`"${postToDelete.title}" was deleted.`);
        setTimeout(() => setDeleteSuccessMsg(''), 4000);
      }
    } catch (err) {
      console.error('[Delete Error]', err);
      alert(err.response?.data?.message || 'Failed to delete post.');
    } finally {
      setIsDeleting(false);
      setPostToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-bold text-2xl sm:text-3xl text-ink-900">
            My Articles
          </h1>
          <p className="text-xs sm:text-sm text-ink-500 mt-1">
            Manage your published stories and in-progress drafts.
          </p>
        </div>

        <Link
          to="/dashboard/posts/new"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-ink-900 hover:bg-editorial-accent text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs"
        >
          <PenSquare className="w-4 h-4" />
          <span>Write New Article</span>
        </Link>
      </div>

      {/* Delete Feedback Toast */}
      {deleteSuccessMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium animate-in fade-in">
          {deleteSuccessMsg}
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-night-800 p-4 rounded-2xl border border-stone-200/90 dark:border-night-700 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-stone-100 dark:bg-night-850 rounded-xl">
          <button
            type="button"
            onClick={() => setStatusFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-white dark:bg-night-750 text-ink-900 dark:text-night-100 font-semibold shadow-xs'
                : 'text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-night-200'
            }`}
          >
            All ({posts.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('published')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === 'published'
                ? 'bg-white dark:bg-night-750 text-emerald-800 dark:text-emerald-300 font-semibold shadow-xs'
                : 'text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-night-200'
            }`}
          >
            Published ({posts.filter(p => p.status === 'published').length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter('draft')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === 'draft'
                ? 'bg-white dark:bg-night-750 text-amber-800 dark:text-amber-300 font-semibold shadow-xs'
                : 'text-ink-600 dark:text-night-400 hover:text-ink-900 dark:hover:text-night-200'
            }`}
          >
            Drafts ({posts.filter(p => p.status === 'draft').length})
          </button>
        </div>

        {/* Local Search Box */}
        <div className="relative flex-1 sm:max-w-xs">
          <input
            type="text"
            placeholder="Filter my articles..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-stone-50 dark:bg-night-850 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-800 focus:border-editorial-accent"
          />
          <Search className="w-3.5 h-3.5 text-ink-400 dark:text-night-400 absolute left-3 top-1/2 -translate-y-1/2" />
        </div>
      </div>

      {/* Articles Table */}
      <div className="bg-white dark:bg-night-800 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-12 text-center">
            <div className="w-8 h-8 border-2 border-editorial-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
            <p className="text-xs text-ink-500 dark:text-night-400">Loading your articles...</p>
          </div>
        ) : filteredPosts.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 dark:bg-night-850 border-b border-stone-100 dark:border-night-700 text-[11px] font-bold uppercase tracking-wider text-ink-500 dark:text-night-400">
                <tr>
                  <th className="py-3.5 px-6">Article</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Engagement</th>
                  <th className="py-3.5 px-4">Last Updated</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-night-700">
                {filteredPosts.map((post) => (
                  <tr key={post._id} className="hover:bg-stone-50/70 dark:hover:bg-night-750 transition-colors">
                    {/* Cover + Title */}
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <img
                          src={post.coverUrl || 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=120&q=80'}
                          alt={post.title}
                          className="w-12 h-12 rounded-lg object-cover shrink-0 border border-stone-200 dark:border-night-700 bg-stone-100 dark:bg-night-850"
                        />
                        <div className="min-w-0">
                          <h4 className="font-semibold text-ink-900 dark:text-night-100 truncate max-w-xs sm:max-w-md">
                            {post.title}
                          </h4>
                          <span className="text-[11px] text-ink-400 dark:text-night-500 font-mono block">
                            slug: {post.slug}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="py-4 px-4 text-xs text-ink-600 dark:text-night-300 font-medium">
                      {post.categories?.[0] || 'General'}
                    </td>

                    {/* Status Badge */}
                    <td className="py-4 px-4">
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

                    {/* Views & Likes */}
                    <td className="py-4 px-4 text-xs text-ink-500 dark:text-night-400 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 mr-3">
                        <Eye className="w-3.5 h-3.5 text-ink-400 dark:text-night-500" />
                        <span>{post.views || 0}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="w-3.5 h-3.5 text-ink-400 dark:text-night-500" />
                        <span>{post.likes?.length || 0}</span>
                      </span>
                    </td>

                    {/* Date */}
                    <td className="py-4 px-4 text-xs text-ink-500 dark:text-night-400 whitespace-nowrap">
                      {formatDate(post.updatedAt || post.createdAt)}
                    </td>

                    {/* Actions */}
                    <td className="py-4 px-6 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/dashboard/posts/${post._id}/edit`}
                          className="p-2 rounded-lg text-ink-600 dark:text-night-300 hover:text-editorial-accent dark:hover:text-orange-400 hover:bg-stone-100 dark:hover:bg-night-750 transition-colors"
                          title="Edit article"
                        >
                          <Edit className="w-4 h-4" />
                        </Link>

                        {post.status === 'published' && (
                          <Link
                            to={`/post/${post.slug}`}
                            target="_blank"
                            className="p-2 rounded-lg text-ink-600 dark:text-night-300 hover:text-ink-900 dark:hover:text-white hover:bg-stone-100 dark:hover:bg-night-750 transition-colors"
                            title="Preview published post"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}

                        <button
                          type="button"
                          onClick={() => setPostToDelete(post)}
                          className="p-2 rounded-lg text-ink-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                          title="Delete article"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-20 p-6">
            <Clock className="w-10 h-10 text-stone-300 dark:text-night-600 mx-auto mb-3" />
            <h3 className="font-serif text-lg font-bold text-ink-900 dark:text-night-100 mb-1">
              No matching articles
            </h3>
            <p className="text-xs text-ink-500 dark:text-night-400 mb-5 max-w-sm mx-auto">
              {searchQuery
                ? `No articles found matching "${searchQuery}".`
                : 'You have not written any articles in this status.'}
            </p>
            <Link
              to="/dashboard/posts/new"
              className="inline-flex items-center gap-2 px-4 py-2 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              <PenSquare className="w-3.5 h-3.5" />
              <span>Create New Article</span>
            </Link>
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!postToDelete}
        title="Delete Article"
        message={`Are you sure you want to permanently delete "${postToDelete?.title}"? This will also remove any comments and cannot be undone.`}
        confirmText="Delete Permanently"
        cancelText="Cancel"
        isDestructive={true}
        isLoading={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setPostToDelete(null)}
      />
    </div>
  );
}
