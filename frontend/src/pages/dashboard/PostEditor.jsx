import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Save,
  Send,
  Calendar,
  Upload,
  ArrowLeft,
  Image as ImageIcon,
  Tag,
  Folder,
  Eye,
  Edit3,
  AlertCircle,
  CheckCircle2,
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  Code,
  List,
  Link as LinkIcon
} from 'lucide-react';
import { postService } from '../../services/postService';
import MarkdownRenderer from '../../components/MarkdownRenderer';

const PRESET_CATEGORIES = ['Technology', 'Programming', 'Design', 'Productivity', 'Career'];

const COVER_PRESETS = [
  {
    name: 'Distributed Cloud',
    url: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Code Terminal',
    url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Editorial Desk',
    url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80'
  },
  {
    name: 'Design Geometry',
    url: 'https://images.unsplash.com/photo-1505682634904-d7c8d95cdc50?auto=format&fit=crop&w=1200&q=80'
  }
];

export default function PostEditor() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'Technology',
    tagsInput: '',
    coverUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80',
    scheduledFor: ''
  });

  const [activeTab, setActiveTab] = useState('split'); // 'split', 'write', 'preview'
  const [isLoadingPost, setIsLoadingPost] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef(null);

  // If in edit mode, load existing post
  useEffect(() => {
    if (isEditing) {
      const loadPost = async () => {
        setIsLoadingPost(true);
        try {
          const data = await postService.getAuthorPosts();
          if (data.success) {
            const found = data.posts.find(p => p._id === id);
            if (found) {
              setFormData({
                title: found.title || '',
                slug: found.slug || '',
                excerpt: found.excerpt || '',
                content: found.content || '',
                category: found.categories?.[0] || 'Technology',
                tagsInput: found.tags?.join(', ') || '',
                coverUrl: found.coverUrl || '',
                scheduledFor: found.scheduledFor ? new Date(found.scheduledFor).toISOString().slice(0, 16) : ''
              });
            } else {
              setErrorMessage('Article not found or you do not have permission to edit it.');
            }
          }
        } catch (err) {
          console.error('[Editor Load Error]', err);
          setErrorMessage('Failed to load existing post data.');
        } finally {
          setIsLoadingPost(false);
        }
      };
      loadPost();
    }
  }, [id, isEditing]);

  // Auto-generate slug when title changes (unless user manually modified slug)
  const handleTitleChange = (e) => {
    const val = e.target.value;
    const autoSlug = val
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    setFormData(prev => ({
      ...prev,
      title: val,
      // In create mode or if slug is empty, update slug automatically
      slug: !isEditing ? autoSlug : prev.slug
    }));
  };

  const handleImageFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorMessage('Cover image must be smaller than 10 MB.');
      return;
    }

    setIsUploadingImage(true);
    setErrorMessage('');

    try {
      const res = await postService.uploadMedia(file);
      if (res.success && res.imageUrl) {
        setFormData(prev => ({ ...prev, coverUrl: res.imageUrl }));
        setSuccessMessage('Cover image uploaded successfully!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err) {
      console.error('[Upload Error]', err);
      setErrorMessage(err.response?.data?.message || 'Failed to upload image.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  // Helper toolbar inserter
  const insertMarkdown = (syntaxBefore, syntaxAfter = '') => {
    const textarea = document.getElementById('markdown-editor-area');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const current = formData.content;
    const selectedText = current.substring(start, end) || 'text';

    const replacement = `${syntaxBefore}${selectedText}${syntaxAfter}`;
    const nextContent = current.substring(0, start) + replacement + current.substring(end);

    setFormData(prev => ({ ...prev, content: nextContent }));

    // Reset cursor after state update
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + syntaxBefore.length,
        start + syntaxBefore.length + selectedText.length
      );
    }, 50);
  };

  const handleSubmit = async (targetStatus) => {
    if (!formData.title.trim()) {
      setErrorMessage('Please provide an article title.');
      return;
    }

    if (!formData.excerpt.trim()) {
      setErrorMessage('Please provide a brief excerpt or summary.');
      return;
    }

    if (!formData.content.trim()) {
      setErrorMessage('Article markdown content cannot be empty.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');
    setSuccessMessage('');

    const tagsArray = formData.tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(Boolean);

    const payload = {
      title: formData.title.trim(),
      customSlug: formData.slug.trim(),
      excerpt: formData.excerpt.trim(),
      content: formData.content,
      categories: [formData.category],
      tags: tagsArray,
      coverUrl: formData.coverUrl.trim(),
      status: targetStatus,
      scheduledFor: targetStatus === 'scheduled' ? formData.scheduledFor : undefined
    };

    try {
      if (isEditing) {
        const res = await postService.updatePost(id, payload);
        if (res.success) {
          setSuccessMessage(`Post updated as ${targetStatus}!`);
          setTimeout(() => navigate('/dashboard/posts'), 1200);
        }
      } else {
        const res = await postService.createPost(payload);
        if (res.success) {
          setSuccessMessage(
            targetStatus === 'published'
              ? 'Congratulations! Your article is live!'
              : 'Draft saved successfully.'
          );
          setTimeout(() => navigate('/dashboard/posts'), 1200);
        }
      }
    } catch (err) {
      console.error('[Editor Submit Error]', err);
      const msg = err.response?.data?.message || 'Failed to save article. Please check inputs.';
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingPost) {
    return (
      <div className="py-20 text-center">
        <div className="w-8 h-8 border-2 border-editorial-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-xs text-ink-500 dark:text-night-300">Loading article editor...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Header & Actions Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-stone-200 dark:border-night-700">
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/posts"
            className="p-2 rounded-xl text-ink-500 dark:text-night-300 hover:text-ink-900 dark:hover:text-night-100 hover:bg-stone-100 dark:hover:bg-night-800 transition-colors"
            title="Back to my articles"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="font-serif font-bold text-2xl text-ink-900 dark:text-night-100">
              {isEditing ? 'Edit Story' : 'Write a New Story'}
            </h1>
            <p className="text-xs text-ink-500 dark:text-night-400">
              Compose in Markdown with live editorial preview and metadata.
            </p>
          </div>
        </div>

        {/* Action Buttons: Save Draft vs Schedule vs Publish */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => handleSubmit('draft')}
            disabled={isSubmitting}
            className="px-4 py-2.5 bg-white dark:bg-night-800 hover:bg-stone-50 dark:hover:bg-night-750 border border-stone-300 dark:border-night-700 text-ink-800 dark:text-night-100 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4 text-ink-500 dark:text-night-400" />
            <span>Save Draft</span>
          </button>

          {formData.scheduledFor && (
            <button
              type="button"
              onClick={() => handleSubmit('scheduled')}
              disabled={isSubmitting}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Calendar className="w-4 h-4" />
              <span>Schedule</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => handleSubmit('published')}
            disabled={isSubmitting}
            className="px-5 py-2.5 bg-editorial-accent hover:bg-amber-800 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Publish Article</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      {errorMessage && (
        <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs flex items-center gap-2.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900/60 text-emerald-800 dark:text-emerald-300 text-xs font-medium flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Metadata Configuration Card */}
      <div className="bg-white dark:bg-night-850 p-6 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-xs space-y-5">
        <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-night-100">Story Metadata</h3>

        {/* Title & Slug */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1">
              Article Title *
            </label>
            <input
              type="text"
              placeholder="e.g. Distributed Consensus in Cloud Infrastructure"
              value={formData.title}
              onChange={handleTitleChange}
              className="w-full px-4 py-2.5 text-base font-serif font-bold bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
            />
          </div>

          <div className="lg:col-span-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1">
              URL Slug *
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="distributed-consensus"
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                className="w-full px-3 py-2.5 text-xs font-mono bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
              />
            </div>
            <p className="text-[11px] text-ink-400 dark:text-night-400 mt-1">Unique SEO-friendly path: /post/{formData.slug || 'slug'}</p>
          </div>
        </div>

        {/* Excerpt */}
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1">
            Article Excerpt / Summary *
          </label>
          <textarea
            rows={2}
            placeholder="A compelling 1-2 sentence overview shown in article cards and search previews..."
            value={formData.excerpt}
            onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
            className="w-full p-3 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent transition-all"
          />
        </div>

        {/* Category & Tags Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1 flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5 text-editorial-accent" />
              Primary Category
            </label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent"
            >
              {PRESET_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 mb-1 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-editorial-accent" />
              Tags (Comma separated)
            </label>
            <input
              type="text"
              placeholder="Architecture, Cloud, TypeScript"
              value={formData.tagsInput}
              onChange={(e) => setFormData({ ...formData, tagsInput: e.target.value })}
              className="w-full px-3 py-2 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent"
            />
          </div>
        </div>

        {/* Cover Image URL & Device Upload with Live Thumbnail Preview */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-editorial-accent" />
              Cover Image URL or Upload
            </label>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingImage}
              className="text-xs text-editorial-accent hover:underline flex items-center gap-1 cursor-pointer font-medium"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>{isUploadingImage ? 'Uploading...' : 'Upload from Device'}</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImageFileUpload}
              accept="image/*"
              className="hidden"
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={formData.coverUrl}
              onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
              className="flex-1 px-3 py-2 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent"
            />
            {/* Quick Sample Presets */}
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="text-[11px] text-ink-400 dark:text-night-400">Presets:</span>
              {COVER_PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setFormData({ ...formData, coverUrl: preset.url })}
                  className="px-2 py-1 text-[10px] font-medium bg-stone-100 dark:bg-night-800 hover:bg-stone-200 dark:hover:bg-night-750 text-ink-700 dark:text-night-200 rounded-md transition-colors cursor-pointer border border-stone-200/60 dark:border-night-700"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule Date Input */}
          <div className="mt-3 pt-3 border-t border-stone-100 dark:border-night-700 flex flex-col sm:flex-row sm:items-center gap-3">
            <label className="text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-night-300 flex items-center gap-1.5 shrink-0">
              <Calendar className="w-3.5 h-3.5 text-editorial-accent" />
              Schedule Publication (Optional):
            </label>
            <input
              type="datetime-local"
              value={formData.scheduledFor}
              onChange={(e) => setFormData({ ...formData, scheduledFor: e.target.value })}
              className="px-3 py-1.5 text-xs bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 text-ink-900 dark:text-night-100 rounded-xl focus:outline-none focus:border-editorial-accent"
            />
            {formData.scheduledFor && (
              <span className="text-[11px] text-amber-600 dark:text-amber-400 font-medium">
                Will automatically go live on this date.
              </span>
            )}
          </div>

          {/* Live Cover Thumbnail Preview */}
          {formData.coverUrl && (
            <div className="mt-3 flex items-center gap-3 p-2 bg-stone-50 dark:bg-night-800 rounded-xl border border-stone-200/80 dark:border-night-700 max-w-sm">
              <img
                src={formData.coverUrl}
                alt="Preview"
                className="w-16 h-10 object-cover rounded-md border border-stone-200 dark:border-night-700"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <span className="text-[11px] text-ink-500 dark:text-night-400 truncate">Cover Image Preview</span>
            </div>
          )}
        </div>
      </div>

      {/* Markdown Editor / Live Preview Section */}
      <div className="bg-white dark:bg-night-850 rounded-3xl border border-stone-200/90 dark:border-night-700 shadow-xs overflow-hidden">
        {/* Editor Toolbar */}
        <div className="px-6 py-3 border-b border-stone-100 dark:border-night-700 bg-stone-50/80 dark:bg-night-800 flex flex-wrap items-center justify-between gap-3">
          {/* Formatting Syntax Buttons */}
          <div className="flex items-center gap-1 flex-wrap">
            <button
              type="button"
              onClick={() => insertMarkdown('## ')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Heading 2"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('### ')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Heading 3"
            >
              <Heading3 className="w-4 h-4" />
            </button>
            <span className="w-px h-4 bg-stone-300 dark:bg-night-700 mx-1" />
            <button
              type="button"
              onClick={() => insertMarkdown('**', '**')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Bold"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('*', '*')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Italic"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('> ')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Blockquote"
            >
              <Quote className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('```javascript\n', '\n```')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Code block"
            >
              <Code className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('- ')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Unordered list"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => insertMarkdown('[', '](https://)')}
              className="p-1.5 rounded hover:bg-stone-200 dark:hover:bg-night-750 text-ink-600 dark:text-night-300 transition-colors"
              title="Link"
            >
              <LinkIcon className="w-4 h-4" />
            </button>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 bg-stone-200/70 dark:bg-night-750 p-1 rounded-xl text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('split')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer hidden md:block ${
                activeTab === 'split' ? 'bg-white dark:bg-night-900 text-ink-900 dark:text-night-100 shadow-xs' : 'text-ink-600 dark:text-night-400'
              }`}
            >
              Split View
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('write')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'write' ? 'bg-white dark:bg-night-900 text-ink-900 dark:text-night-100 shadow-xs' : 'text-ink-600 dark:text-night-400'
              }`}
            >
              Write
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('preview')}
              className={`px-3 py-1 rounded-lg transition-colors cursor-pointer ${
                activeTab === 'preview' ? 'bg-white dark:bg-night-900 text-ink-900 dark:text-night-100 shadow-xs' : 'text-ink-600 dark:text-night-400'
              }`}
            >
              Live Preview
            </button>
          </div>
        </div>

        {/* Editor Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[500px]">
          {/* Write Pane */}
          {(activeTab === 'split' || activeTab === 'write') && (
            <div
              className={`${
                activeTab === 'split' ? 'md:col-span-6 border-r border-stone-200 dark:border-night-700' : 'md:col-span-12'
              } p-4 sm:p-6 flex flex-col`}
            >
              <textarea
                id="markdown-editor-area"
                rows={22}
                placeholder="Write your article in Markdown. Use ## for headings, **bold**, `inline code`, or code blocks..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                className="w-full flex-1 p-3 text-sm font-mono text-ink-900 dark:text-night-100 bg-stone-50 dark:bg-night-800 border border-stone-200 dark:border-night-700 rounded-xl focus:outline-none focus:bg-white dark:focus:bg-night-750 focus:border-editorial-accent leading-relaxed resize-y"
              />
            </div>
          )}

          {/* Preview Pane */}
          {(activeTab === 'split' || activeTab === 'preview') && (
            <div
              className={`${
                activeTab === 'split' ? 'md:col-span-6' : 'md:col-span-12'
              } p-6 sm:p-8 overflow-y-auto bg-stone-50/50 dark:bg-night-900/60`}
            >
              <div className="text-[11px] font-bold uppercase tracking-widest text-ink-400 dark:text-night-400 mb-4 pb-2 border-b border-stone-200 dark:border-night-700 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-editorial-accent" />
                <span>Live Editorial Preview</span>
              </div>
              {formData.content.trim() ? (
                <MarkdownRenderer content={formData.content} />
              ) : (
                <p className="text-xs text-ink-400 dark:text-night-400 italic">
                  Markdown preview will render here in real-time as you write...
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
