import React, { useState, useEffect } from 'react';
import {
  Users,
  FileText,
  MessageSquare,
  Shield,
  Eye,
  Star,
  CheckCircle,
  XCircle,
  RefreshCw,
  Search,
  Filter
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatDate } from '../../utils/formatDate';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview', 'users', 'posts', 'comments'
  const [metrics, setMetrics] = useState(null);
  const [recentUsers, setRecentUsers] = useState([]);
  const [recentPosts, setRecentPosts] = useState([]);

  // Data lists
  const [usersList, setUsersList] = useState([]);
  const [postsList, setPostsList] = useState([]);
  const [commentsList, setCommentsList] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const loadOverview = async () => {
    setIsLoading(true);
    try {
      const data = await adminService.getOverview();
      if (data.success) {
        setMetrics(data.metrics);
        setRecentUsers(data.recentUsers || []);
        setRecentPosts(data.recentPosts || []);
      }
    } catch (err) {
      console.error('[Admin Overview Error]', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await adminService.getUsers({ search: searchTerm });
      if (data.success) {
        setUsersList(data.users || []);
      }
    } catch (err) {
      console.error('[Admin Users Error]', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadPosts = async () => {
    setIsLoading(true);
    try {
      const data = await adminService.getPosts({ search: searchTerm });
      if (data.success) {
        setPostsList(data.posts || []);
      }
    } catch (err) {
      console.error('[Admin Posts Error]', err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadComments = async () => {
    setIsLoading(true);
    try {
      const data = await adminService.getComments();
      if (data.success) {
        setCommentsList(data.comments || []);
      }
    } catch (err) {
      console.error('[Admin Comments Error]', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'overview') loadOverview();
    if (activeTab === 'users') loadUsers();
    if (activeTab === 'posts') loadPosts();
    if (activeTab === 'comments') loadComments();
  }, [activeTab]);

  const handleRoleChange = async (userId, newRole) => {
    try {
      const res = await adminService.updateUserRole(userId, newRole);
      if (res.success) {
        setStatusMessage(res.message);
        setUsersList(prev => prev.map(u => (u._id === userId ? { ...u, role: newRole } : u)));
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      setStatusMessage(err.response?.data?.message || 'Role update failed.');
    }
  };

  const handleStatusToggle = async (userId) => {
    try {
      const res = await adminService.toggleUserStatus(userId);
      if (res.success) {
        setStatusMessage(res.message);
        setUsersList(prev =>
          prev.map(u => (u._id === userId ? { ...u, isActive: res.user.isActive } : u))
        );
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      setStatusMessage(err.response?.data?.message || 'Status toggle failed.');
    }
  };

  const handleFeatureToggle = async (postId) => {
    try {
      const res = await adminService.toggleFeaturePost(postId);
      if (res.success) {
        setStatusMessage(res.message);
        setPostsList(prev =>
          prev.map(p => (p._id === postId ? { ...p, isFeatured: res.post.isFeatured } : p))
        );
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      setStatusMessage(err.response?.data?.message || 'Feature toggle failed.');
    }
  };

  const handleApproveToggle = async (commentId) => {
    try {
      const res = await adminService.toggleApproveComment(commentId);
      if (res.success) {
        setStatusMessage(res.message);
        setCommentsList(prev =>
          prev.map(c => (c._id === commentId ? { ...c, isApproved: res.comment.isApproved } : c))
        );
        setTimeout(() => setStatusMessage(''), 3000);
      }
    } catch (err) {
      setStatusMessage(err.response?.data?.message || 'Comment moderation failed.');
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-night-700">
        <div>
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-editorial-accent" />
            <h1 className="font-serif font-bold text-2xl text-ink-900 dark:text-night-100">
              Platform Administration
            </h1>
          </div>
          <p className="text-xs text-ink-500 dark:text-night-400 mt-0.5">
            Global governance, user role elevations, content moderation, and metrics overview.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-stone-100 dark:bg-night-800 p-1 rounded-xl text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-white dark:bg-night-700 text-ink-900 dark:text-night-100 shadow-xs'
                : 'text-ink-600 dark:text-night-400'
            }`}
          >
            Overview
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'users'
                ? 'bg-white dark:bg-night-700 text-ink-900 dark:text-night-100 shadow-xs'
                : 'text-ink-600 dark:text-night-400'
            }`}
          >
            Users
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('posts')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'posts'
                ? 'bg-white dark:bg-night-700 text-ink-900 dark:text-night-100 shadow-xs'
                : 'text-ink-600 dark:text-night-400'
            }`}
          >
            All Posts
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('comments')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'comments'
                ? 'bg-white dark:bg-night-700 text-ink-900 dark:text-night-100 shadow-xs'
                : 'text-ink-600 dark:text-night-400'
            }`}
          >
            Comments
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-xs text-amber-800 dark:text-amber-300 font-medium animate-in fade-in">
          {statusMessage}
        </div>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === 'overview' && metrics && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white dark:bg-night-850 p-5 rounded-2xl border border-stone-200/90 dark:border-night-700 shadow-xs">
              <div className="text-xs uppercase tracking-wider text-ink-400 dark:text-night-400 font-semibold mb-1">
                Total Users
              </div>
              <div className="text-3xl font-serif font-bold text-ink-900 dark:text-night-100">
                {metrics.users.total}
              </div>
              <div className="text-[11px] text-ink-500 dark:text-night-400 mt-2">
                {metrics.users.authors} Authors • {metrics.users.readers} Readers
              </div>
            </div>

            <div className="bg-white dark:bg-night-850 p-5 rounded-2xl border border-stone-200/90 dark:border-night-700 shadow-xs">
              <div className="text-xs uppercase tracking-wider text-ink-400 dark:text-night-400 font-semibold mb-1">
                Articles Published
              </div>
              <div className="text-3xl font-serif font-bold text-editorial-accent">
                {metrics.posts.published}
              </div>
              <div className="text-[11px] text-ink-500 dark:text-night-400 mt-2">
                {metrics.posts.drafts} Drafts • {metrics.posts.scheduled || 0} Scheduled
              </div>
            </div>

            <div className="bg-white dark:bg-night-850 p-5 rounded-2xl border border-stone-200/90 dark:border-night-700 shadow-xs">
              <div className="text-xs uppercase tracking-wider text-ink-400 dark:text-night-400 font-semibold mb-1">
                Sitewide Views
              </div>
              <div className="text-3xl font-serif font-bold text-ink-900 dark:text-night-100">
                {metrics.posts.totalViews}
              </div>
              <div className="text-[11px] text-ink-500 dark:text-night-400 mt-2">
                {metrics.posts.totalLikes} Total Likes
              </div>
            </div>

            <div className="bg-white dark:bg-night-850 p-5 rounded-2xl border border-stone-200/90 dark:border-night-700 shadow-xs">
              <div className="text-xs uppercase tracking-wider text-ink-400 dark:text-night-400 font-semibold mb-1">
                Total Discussions
              </div>
              <div className="text-3xl font-serif font-bold text-ink-900 dark:text-night-100">
                {metrics.comments.total}
              </div>
              <div className="text-[11px] text-ink-500 dark:text-night-400 mt-2">
                Reader and author comments
              </div>
            </div>
          </div>

          {/* Recent Registrations & Articles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-night-850 p-6 rounded-2xl border border-stone-200/90 dark:border-night-700">
              <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-night-100 mb-4">
                Recent User Registrations
              </h3>
              <div className="space-y-3">
                {recentUsers.map(u => (
                  <div key={u._id} className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-night-800">
                    <div className="flex items-center gap-3">
                      <img src={u.avatarUrl} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <p className="text-xs font-semibold text-ink-900 dark:text-night-100">{u.name}</p>
                        <p className="text-[11px] text-ink-500 dark:text-night-400">{u.email}</p>
                      </div>
                    </div>
                    <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400">
                      {u.role}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-night-850 p-6 rounded-2xl border border-stone-200/90 dark:border-night-700">
              <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-night-100 mb-4">
                Latest Platform Articles
              </h3>
              <div className="space-y-3">
                {recentPosts.map(p => (
                  <div key={p._id} className="flex items-center justify-between p-2 rounded-xl bg-stone-50 dark:bg-night-800">
                    <div className="truncate pr-3">
                      <p className="text-xs font-semibold text-ink-900 dark:text-night-100 truncate">{p.title}</p>
                      <p className="text-[11px] text-ink-500 dark:text-night-400">by {p.authorId?.name || 'Unknown'}</p>
                    </div>
                    <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded ${
                      p.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-800'
                    }`}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeTab === 'users' && (
        <div className="bg-white dark:bg-night-850 rounded-2xl border border-stone-200/90 dark:border-night-700 overflow-hidden">
          <div className="p-4 border-b border-stone-200 dark:border-night-700 flex gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search user by name or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && loadUsers()}
                className="w-full pl-9 pr-4 py-2 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 rounded-xl text-ink-900 dark:text-night-100 focus:outline-none"
              />
              <Search className="w-4 h-4 text-ink-400 absolute left-3 top-2.5" />
            </div>
            <button
              onClick={loadUsers}
              className="px-4 py-2 bg-ink-900 dark:bg-editorial-accent text-white rounded-xl text-xs font-semibold uppercase"
            >
              Filter
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-night-800 border-b border-stone-200 dark:border-night-700 text-ink-500 dark:text-night-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4">User</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-night-700">
                {usersList.map(u => (
                  <tr key={u._id} className="hover:bg-stone-50/50 dark:hover:bg-night-800/50">
                    <td className="p-4 flex items-center gap-3">
                      <img src={u.avatarUrl} alt={u.name} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <div className="font-semibold text-ink-900 dark:text-night-100">{u.name}</div>
                        <div className="text-[11px] text-ink-500 dark:text-night-400 font-mono">{u.email}</div>
                      </div>
                    </td>
                    <td className="p-4">
                      <select
                        value={u.role}
                        onChange={e => handleRoleChange(u._id, e.target.value)}
                        className="px-2 py-1 rounded bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 font-semibold"
                      >
                        <option value="reader">reader</option>
                        <option value="author">author</option>
                        <option value="admin">admin</option>
                      </select>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        u.isActive !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {u.isActive !== false ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                    <td className="p-4 text-ink-500 dark:text-night-400">
                      {formatDate(u.createdAt)}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleStatusToggle(u._id)}
                        className="text-xs text-editorial-accent hover:underline font-semibold"
                      >
                        {u.isActive !== false ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* POSTS TAB */}
      {activeTab === 'posts' && (
        <div className="bg-white dark:bg-night-850 rounded-2xl border border-stone-200/90 dark:border-night-700 overflow-hidden">
          <div className="p-4 border-b border-stone-200 dark:border-night-700 flex gap-3">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search articles by title or slug..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && loadPosts()}
                className="w-full pl-9 pr-4 py-2 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 rounded-xl text-ink-900 dark:text-night-100 focus:outline-none"
              />
              <Search className="w-4 h-4 text-ink-400 absolute left-3 top-2.5" />
            </div>
            <button
              onClick={loadPosts}
              className="px-4 py-2 bg-ink-900 dark:bg-editorial-accent text-white rounded-xl text-xs font-semibold uppercase"
            >
              Filter
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-night-800 border-b border-stone-200 dark:border-night-700 text-ink-500 dark:text-night-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4">Title</th>
                  <th className="p-4">Author</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Views</th>
                  <th className="p-4 text-right">Featured</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-night-700">
                {postsList.map(p => (
                  <tr key={p._id} className="hover:bg-stone-50/50 dark:hover:bg-night-800/50">
                    <td className="p-4 max-w-sm truncate">
                      <div className="font-semibold text-ink-900 dark:text-night-100 truncate">{p.title}</div>
                      <div className="text-[11px] text-ink-400 dark:text-night-500 font-mono">/post/{p.slug}</div>
                    </td>
                    <td className="p-4 text-ink-600 dark:text-night-300">
                      {p.authorId?.name || 'Unknown'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        p.status === 'published' ? 'bg-emerald-100 text-emerald-800' : 'bg-stone-200 text-stone-800'
                      }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-4 text-ink-600 dark:text-night-300">
                      {p.views || 0}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleFeatureToggle(p._id)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium cursor-pointer ${
                          p.isFeatured
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-stone-100 text-stone-600 dark:bg-night-800 dark:text-night-400'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${p.isFeatured ? 'fill-amber-500 text-amber-500' : ''}`} />
                        <span>{p.isFeatured ? 'Featured' : 'Make Featured'}</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* COMMENTS TAB */}
      {activeTab === 'comments' && (
        <div className="bg-white dark:bg-night-850 rounded-2xl border border-stone-200/90 dark:border-night-700 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-stone-50 dark:bg-night-800 border-b border-stone-200 dark:border-night-700 text-ink-500 dark:text-night-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="p-4">Author</th>
                  <th className="p-4">Comment</th>
                  <th className="p-4">Article</th>
                  <th className="p-4">Status</th>
                  <th className="p-4 text-right">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-night-700">
                {commentsList.map(c => (
                  <tr key={c._id} className="hover:bg-stone-50/50 dark:hover:bg-night-800/50">
                    <td className="p-4 font-semibold text-ink-900 dark:text-night-100">
                      {c.userId?.name || 'Reader'}
                    </td>
                    <td className="p-4 max-w-md text-ink-700 dark:text-night-300">
                      {c.body}
                    </td>
                    <td className="p-4 text-ink-500 dark:text-night-400 truncate max-w-xs">
                      {c.postId?.title || 'Unknown post'}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        c.isApproved !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {c.isApproved !== false ? 'Approved' : 'Hidden'}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleApproveToggle(c._id)}
                        className="text-xs text-editorial-accent hover:underline font-semibold"
                      >
                        {c.isApproved !== false ? 'Hide' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
