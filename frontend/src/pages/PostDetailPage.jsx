import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Clock,
  Eye,
  Heart,
  Bookmark,
  Share2,
  Check,
  Twitter,
  Linkedin,
  ArrowLeft,
  MessageSquare,
  Send,
  CornerDownRight,
  Trash2,
  AlertCircle
} from 'lucide-react';
import { postService } from '../services/postService';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/formatDate';
import MarkdownRenderer from '../components/MarkdownRenderer';
import TableOfContents from '../components/TableOfContents';
import ArticleCard from '../components/ArticleCard';
import { ArticleDetailSkeleton } from '../components/LoadingSkeleton';

export default function PostDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [post, setPost] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [newCommentBody, setNewCommentBody] = useState('');
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [isLiking, setIsLiking] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyBody, setReplyBody] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    const fetchArticle = async () => {
      setIsLoading(true);
      setError(null);
      window.scrollTo(0, 0);

      try {
        const data = await postService.getPostBySlug(slug);
        if (data.success && data.post) {
          setPost(data.post);
          setRelatedPosts(data.relatedPosts || []);
          setIsLiked(!!data.post.isLiked);
          setLikesCount(data.post.likes?.length || 0);

          if (user && user.bookmarks) {
            setIsBookmarked(user.bookmarks.some((bId) => (bId._id || bId) === data.post._id));
          }

          // Fetch comments for this post
          try {
            const commentsRes = await postService.getPostComments(data.post._id);
            if (commentsRes.success) {
              setComments(commentsRes.comments || []);
            }
          } catch (commErr) {
            console.warn('[PostDetail] Comments load warning:', commErr);
          }
        }
      } catch (err) {
        console.error('[PostDetail] Fetch error:', err);
        if (err.response && err.response.status === 404) {
          setError('The requested article does not exist or has not been published yet.');
        } else {
          setError('Failed to load this article. Please check your network connection.');
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchArticle();
  }, [slug]);

  const handleLikeToggle = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (isLiking || !post) return;

    setIsLiking(true);
    // Optimistic UI update
    const previousState = isLiked;
    const previousCount = likesCount;
    setIsLiked(!previousState);
    setLikesCount(previousState ? previousCount - 1 : previousCount + 1);

    try {
      const data = await postService.toggleLikePost(post._id);
      if (data.success) {
        setIsLiked(data.isLiked);
        setLikesCount(data.likesCount);
      }
    } catch (err) {
      // Revert on failure
      setIsLiked(previousState);
      setLikesCount(previousCount);
      console.error('[Like Error]', err);
    } finally {
      setIsLiking(false);
    }
  };

  const handleBookmarkToggle = async () => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    if (!post) return;

    try {
      const data = await postService.toggleBookmarkPost(post._id);
      if (data.success) {
        setIsBookmarked(data.isBookmarked);
      }
    } catch (err) {
      console.error('[Bookmark Error]', err);
    }
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!newCommentBody.trim() || !post) return;
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    setIsSubmittingComment(true);
    try {
      const res = await postService.addComment({
        postId: post._id,
        body: newCommentBody.trim()
      });
      if (res.success && res.comment) {
        setComments((prev) => [res.comment, ...prev]);
        setNewCommentBody('');
      }
    } catch (err) {
      console.error('[Add Comment Error]', err);
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleReplySubmit = async (e, parentId) => {
    e.preventDefault();
    if (!replyBody.trim() || !post) return;
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    try {
      const res = await postService.addComment({
        postId: post._id,
        body: replyBody.trim(),
        parentId
      });
      if (res.success && res.comment) {
        // Add reply to target parent comment in state
        setComments((prev) =>
          prev.map((c) => {
            if (c._id === parentId) {
              return { ...c, replies: [...(c.replies || []), res.comment] };
            }
            return c;
          })
        );
        setReplyBody('');
        setReplyingTo(null);
      }
    } catch (err) {
      console.error('[Reply Comment Error]', err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      const res = await postService.deleteComment(commentId);
      if (res.success) {
        // Remove from top-level or child replies
        setComments((prev) =>
          prev
            .filter((c) => c._id !== commentId)
            .map((c) => ({
              ...c,
              replies: (c.replies || []).filter((r) => r._id !== commentId)
            }))
        );
      }
    } catch (err) {
      console.error('[Delete Comment Error]', err);
    }
  };

  if (isLoading) {
    return <ArticleDetailSkeleton />;
  }

  if (error || !post) {
    return (
      <div className="max-w-2xl mx-auto py-24 px-4 text-center">
        <div className="bg-white p-8 rounded-2xl border border-stone-200 shadow-sm">
          <AlertCircle className="w-12 h-12 text-stone-400 mx-auto mb-4" />
          <h1 className="font-serif text-2xl font-bold text-ink-900 mb-2">
            Article Unavailable
          </h1>
          <p className="text-sm text-ink-600 mb-6 leading-relaxed">
            {error || 'This article could not be found. It may be in draft status or removed by the author.'}
          </p>
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-ink-900 text-white rounded-xl text-xs font-semibold uppercase tracking-wider hover:bg-editorial-accent transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Archive</span>
          </Link>
        </div>
      </div>
    );
  }

  const author = post.authorId || {
    name: 'Inkspire Contributor',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80',
    bio: 'Technical author and researcher.'
  };

  return (
    <div className="py-8 sm:py-12">
      {/* Back button */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-6">
        <Link
          to="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-ink-500 dark:text-night-400 hover:text-editorial-accent transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Articles</span>
        </Link>
      </div>

      <article className="max-w-4xl mx-auto px-4 sm:px-6">
        {/* Header Metadata */}
        <header className="mb-8">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-editorial-accent mb-3">
            <span>{post.categories?.[0] || 'Engineering'}</span>
            <span className="text-stone-300 dark:text-night-600">•</span>
            <span className="text-ink-500 dark:text-night-400 flex items-center gap-1 font-normal lowercase">
              <Clock className="w-3 h-3" />
              {post.readingMinutes || 3} min read
            </span>
            {post.views > 0 && (
              <>
                <span className="text-stone-300 dark:text-night-600">•</span>
                <span className="text-ink-500 dark:text-night-400 flex items-center gap-1 font-normal lowercase">
                  <Eye className="w-3 h-3" />
                  {post.views} views
                </span>
              </>
            )}
          </div>

          <h1 className="font-serif font-bold text-3xl sm:text-4xl md:text-5xl text-ink-900 dark:text-night-100 leading-[1.2] tracking-tight mb-6">
            {post.title}
          </h1>

          <p className="text-lg text-ink-600 dark:text-night-300 leading-relaxed font-serif italic mb-8">
            {post.excerpt}
          </p>

          {/* Author Byline Card */}
          <div className="flex items-center justify-between py-4 border-y border-stone-200/90 dark:border-night-700 text-sm">
            <div className="flex items-center gap-3">
              <img
                src={author.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=96&q=80'}
                alt={author.name}
                className="w-11 h-11 rounded-full object-cover border border-stone-200 dark:border-night-700"
              />
              <div>
                <p className="font-semibold text-ink-900 dark:text-night-100">{author.name}</p>
                <p className="text-xs text-ink-500 dark:text-night-400">
                  Published on {formatDate(post.publishedAt || post.createdAt)}
                </p>
              </div>
            </div>

            {/* Top Share & Like icons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleLikeToggle}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  isLiked
                    ? 'bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-900 text-red-600 dark:text-red-400'
                    : 'bg-white dark:bg-night-800 border-stone-200 dark:border-night-700 text-ink-600 dark:text-night-300 hover:border-red-200 hover:text-red-600'
                }`}
                title={isAuthenticated ? 'Like this article' : 'Sign in to like'}
              >
                <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-red-500 text-red-500' : ''}`} />
                <span>{likesCount}</span>
              </button>

              <button
                type="button"
                onClick={handleBookmarkToggle}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                  isBookmarked
                    ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400'
                    : 'bg-white dark:bg-night-800 border-stone-200 dark:border-night-700 text-ink-600 dark:text-night-300 hover:border-amber-300 hover:text-amber-700'
                }`}
                title={isBookmarked ? 'Saved to bookmarks' : 'Bookmark for later'}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-amber-600 text-amber-600' : ''}`} />
                <span className="hidden sm:inline">{isBookmarked ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                className="p-1.5 rounded-full bg-white dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-600 dark:text-night-300 hover:text-editorial-accent transition-colors cursor-pointer"
                title="Copy article link"
              >
                {copiedLink ? <Check className="w-4 h-4 text-emerald-600" /> : <Share2 className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* Cover Image */}
        {post.coverUrl && (
          <div className="rounded-2xl overflow-hidden aspect-[16/9] mb-10 shadow-sm bg-stone-100 dark:bg-night-850">
            <img
              src={post.coverUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Dynamic Table of Contents */}
        <TableOfContents content={post.content} />

        {/* Article Body Content */}
        <div className="bg-white dark:bg-night-850 rounded-2xl p-6 sm:p-10 md:p-12 border border-stone-200/90 dark:border-night-700 shadow-xs mb-12">
          <MarkdownRenderer content={post.content} />

          {/* Tags Footer */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-10 pt-6 border-t border-stone-100 dark:border-night-700 flex items-center gap-2 flex-wrap">
              <span className="text-xs font-semibold text-ink-400 dark:text-night-400 uppercase tracking-wider">
                Filed under:
              </span>
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  to={`/explore?tag=${encodeURIComponent(tag)}`}
                  className="px-3 py-1 rounded-md text-xs font-medium bg-stone-100 dark:bg-night-800 text-ink-700 dark:text-night-200 hover:bg-editorial-light hover:text-editorial-accent transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Author Bio Box */}
        <div className="bg-paper-200 dark:bg-night-800 rounded-2xl p-6 sm:p-8 border border-stone-300/70 dark:border-night-700 mb-12 flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <img
            src={author.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=128&q=80'}
            alt={author.name}
            className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-night-700 shadow-xs shrink-0"
          />
          <div className="flex-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-editorial-accent">
              Written by
            </span>
            <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-night-100">{author.name}</h3>
            <p className="text-xs text-ink-600 dark:text-night-400 mt-1 leading-relaxed">
              {author.bio || 'Author and regular contributor to the Inkspire engineering and design publication.'}
            </p>
          </div>
        </div>

        {/* Interactive Comments Section */}
        <section className="bg-white dark:bg-night-850 rounded-2xl p-6 sm:p-8 border border-stone-200/90 dark:border-night-700 shadow-xs mb-14">
          <div className="flex items-center gap-2 mb-6 pb-4 border-b border-stone-100 dark:border-night-700">
            <MessageSquare className="w-5 h-5 text-editorial-accent" />
            <h3 className="font-serif font-bold text-xl text-ink-900 dark:text-night-100">
              Discussion ({comments.length})
            </h3>
          </div>

          {/* New Comment Input */}
          {isAuthenticated ? (
            <form onSubmit={handleCommentSubmit} className="mb-8">
              <div className="flex gap-3">
                <img
                  src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=64&q=80'}
                  alt={user?.name}
                  className="w-8 h-8 rounded-full object-cover shrink-0 mt-1"
                />
                <div className="flex-1 space-y-2">
                  <textarea
                    rows={3}
                    placeholder="Contribute to this discussion with technical feedback or questions..."
                    value={newCommentBody}
                    onChange={(e) => setNewCommentBody(e.target.value)}
                    className="w-full p-3 text-sm bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-800 focus:border-editorial-accent transition-all resize-y"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isSubmittingComment || !newCommentBody.trim()}
                      className="px-4 py-2 bg-ink-900 dark:bg-editorial-accent hover:bg-editorial-accent dark:hover:bg-orange-600 disabled:opacity-50 text-white rounded-lg text-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3 h-3" />
                      <span>{isSubmittingComment ? 'Posting...' : 'Post Comment'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          ) : (
            <div className="p-4 rounded-xl bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-center mb-8">
              <p className="text-xs text-ink-600 dark:text-night-300 mb-2">
                Sign in to join the conversation and post technical feedback.
              </p>
              <Link
                to={`/login?redirect=${encodeURIComponent(window.location.pathname)}`}
                className="inline-block px-4 py-1.5 bg-ink-900 dark:bg-editorial-accent text-white rounded-lg text-xs font-semibold uppercase tracking-wider hover:bg-editorial-accent dark:hover:bg-orange-600 transition-colors"
              >
                Sign In to Comment
              </Link>
            </div>
          )}

          {/* Comment Stream */}
          {comments.length > 0 ? (
            <div className="space-y-4">
              {comments.map((comm) => (
                <div key={comm._id} className="p-4 rounded-xl bg-stone-50 dark:bg-night-800 border border-stone-100 dark:border-night-700 space-y-3">
                  <div className="flex gap-3">
                    <img
                      src={comm.userId?.avatarUrl || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=64&q=80'}
                      alt={comm.userId?.name || 'Reader'}
                      className="w-8 h-8 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-semibold text-ink-900 dark:text-night-100 flex items-center gap-1.5">
                          {comm.userId?.name || 'Community Member'}
                          {comm.userId?.role === 'admin' && (
                            <span className="text-[10px] bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 px-1.5 py-0.2 rounded font-semibold uppercase">Admin</span>
                          )}
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-ink-400 dark:text-night-500">
                            {formatDate(comm.createdAt)}
                          </span>
                          {(user?._id === comm.userId?._id || user?.role === 'admin') && (
                            <button
                              type="button"
                              onClick={() => handleDeleteComment(comm._id)}
                              className="text-stone-400 hover:text-red-500 transition-colors p-1"
                              title="Delete comment"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>
                      <p className="text-xs text-ink-700 dark:text-night-300 leading-relaxed">
                        {comm.body}
                      </p>

                      {/* Reply button trigger */}
                      {isAuthenticated && (
                        <button
                          type="button"
                          onClick={() => setReplyingTo(replyingTo === comm._id ? null : comm._id)}
                          className="mt-2 text-[11px] font-medium text-editorial-accent hover:underline flex items-center gap-1"
                        >
                          <CornerDownRight className="w-3 h-3" />
                          <span>{replyingTo === comm._id ? 'Cancel Reply' : 'Reply'}</span>
                        </button>
                      )}

                      {/* Reply form */}
                      {replyingTo === comm._id && (
                        <form onSubmit={(e) => handleReplySubmit(e, comm._id)} className="mt-3 flex gap-2">
                          <input
                            type="text"
                            placeholder="Write a response..."
                            value={replyBody}
                            onChange={(e) => setReplyBody(e.target.value)}
                            className="flex-1 px-3 py-1.5 text-xs bg-white dark:bg-night-850 border border-stone-200 dark:border-night-700 rounded-lg text-ink-900 dark:text-night-100 focus:outline-none focus:border-editorial-accent"
                          />
                          <button
                            type="submit"
                            disabled={!replyBody.trim()}
                            className="px-3 py-1.5 bg-ink-900 dark:bg-editorial-accent text-white rounded-lg text-xs font-semibold uppercase tracking-wider disabled:opacity-50"
                          >
                            Reply
                          </button>
                        </form>
                      )}
                    </div>
                  </div>

                  {/* Nested child replies */}
                  {comm.replies && comm.replies.length > 0 && (
                    <div className="ml-8 pl-4 border-l-2 border-stone-200 dark:border-night-700 space-y-3 pt-2">
                      {comm.replies.map((reply) => (
                        <div key={reply._id} className="flex gap-2.5">
                          <img
                            src={reply.userId?.avatarUrl || 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=64&q=80'}
                            alt={reply.userId?.name}
                            className="w-6 h-6 rounded-full object-cover shrink-0"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-0.5">
                              <span className="text-[11px] font-semibold text-ink-900 dark:text-night-100">
                                {reply.userId?.name}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[10px] text-ink-400 dark:text-night-500">
                                  {formatDate(reply.createdAt)}
                                </span>
                                {(user?._id === reply.userId?._id || user?.role === 'admin') && (
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteComment(reply._id)}
                                    className="text-stone-400 hover:text-red-500 transition-colors p-0.5"
                                    title="Delete reply"
                                  >
                                    <Trash2 className="w-2.5 h-2.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-xs text-ink-700 dark:text-night-300">
                              {reply.body}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-ink-400 dark:text-night-500 text-center py-4 italic">
              No comments yet. Be the first to share your perspectives!
            </p>
          )}
        </section>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="pt-8 border-t border-stone-200 dark:border-night-700">
            <h3 className="font-serif font-bold text-2xl text-ink-900 dark:text-night-100 mb-6">
              More Stories in {post.categories?.[0] || 'This Category'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {relatedPosts.map((rel) => (
                <ArticleCard key={rel._id} post={rel} />
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}
