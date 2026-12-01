const Post = require('../models/Post');
const { generateUniqueSlug } = require('../utils/slugify');

/**
 * @route   GET /api/posts
 * @desc    Get paginated published blog posts with optional filters (search, category, tag)
 * @access  Public
 */
const getPosts = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 9));
    const skip = (page - 1) * limit;

    const { category, tag, search } = req.query;

    // By default, public queries only return published articles
    const query = { status: 'published' };

    // Filter by category
    if (category && category !== 'All' && category !== 'all') {
      query.categories = { $regex: new RegExp(`^${category}$`, 'i') };
    }

    // Filter by tag
    if (tag) {
      query.tags = { $regex: new RegExp(`^${tag}$`, 'i') };
    }

    // Keyword search in title and excerpt
    if (search && search.trim()) {
      const sanitizedSearch = search.trim();
      query.$or = [
        { title: { $regex: sanitizedSearch, $options: 'i' } },
        { excerpt: { $regex: sanitizedSearch, $options: 'i' } }
      ];
    }

    const [posts, totalPosts] = await Promise.all([
      Post.find(query)
        .populate('authorId', 'name avatarUrl bio role')
        .sort({ publishedAt: -1, createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean({ virtuals: true }),
      Post.countDocuments(query)
    ]);

    const totalPages = Math.ceil(totalPosts / limit) || 1;

    res.status(200).json({
      success: true,
      count: posts.length,
      pagination: {
        totalPosts,
        totalPages,
        currentPage: page,
        hasMore: page < totalPages
      },
      posts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/posts/featured
 * @desc    Get top featured articles for landing hero
 * @access  Public
 */
const getFeaturedPosts = async (req, res, next) => {
  try {
    const featured = await Post.find({ status: 'published' })
      .populate('authorId', 'name avatarUrl bio')
      .sort({ views: -1, publishedAt: -1 })
      .limit(3)
      .lean({ virtuals: true });

    res.status(200).json({
      success: true,
      posts: featured
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/posts/:slug
 * @desc    Get a single post by slug, increment view count safely
 * @access  Public (optional auth for drafts or like status check)
 */
const getPostBySlug = async (req, res, next) => {
  try {
    const { slug } = req.params;

    const post = await Post.findOne({ slug })
      .populate('authorId', 'name avatarUrl bio role');

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Article not found.'
      });
    }

    // If draft, only author or admin can view
    if (post.status === 'draft') {
      const isAuthor = req.user && post.authorId && post.authorId._id.toString() === req.user._id.toString();
      const isAdmin = req.user && req.user.role === 'admin';

      if (!isAuthor && !isAdmin) {
        return res.status(404).json({
          success: false,
          message: 'Article not found.'
        });
      }
    } else {
      // Increment view count atomically only for published posts
      await Post.updateOne({ _id: post._id }, { $inc: { views: 1 } });
      post.views += 1;
    }

    // Related posts in same category (up to 3)
    const relatedPosts = await Post.find({
      status: 'published',
      _id: { $ne: post._id },
      categories: { $in: post.categories }
    })
      .populate('authorId', 'name avatarUrl')
      .select('title slug coverUrl categories publishedAt readingMinutes')
      .limit(3)
      .lean({ virtuals: true });

    const postData = post.toJSON();

    // Check if current user has liked this post
    if (req.user && post.likes) {
      postData.isLiked = post.likes.some(
        likeId => likeId.toString() === req.user._id.toString()
      );
    } else {
      postData.isLiked = false;
    }

    res.status(200).json({
      success: true,
      post: postData,
      relatedPosts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/posts/author/mine
 * @desc    Get author's posts (drafts + published) with analytics overview
 * @access  Private (author or admin)
 */
const getAuthorPosts = async (req, res, next) => {
  try {
    const authorId = req.user._id;

    const posts = await Post.find({ authorId })
      .sort({ updatedAt: -1 })
      .lean({ virtuals: true });

    // Calculate real stats from database records
    const totalPosts = posts.length;
    const publishedCount = posts.filter(p => p.status === 'published').length;
    const draftCount = posts.filter(p => p.status === 'draft').length;
    const totalViews = posts.reduce((acc, p) => acc + (p.views || 0), 0);
    const totalLikes = posts.reduce((acc, p) => acc + (p.likes ? p.likes.length : 0), 0);

    res.status(200).json({
      success: true,
      stats: {
        totalPosts,
        publishedCount,
        draftCount,
        totalViews,
        totalLikes
      },
      posts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/posts
 * @desc    Create a new blog post
 * @access  Private (author or admin)
 */
const createPost = async (req, res, next) => {
  try {
    const {
      title,
      content,
      excerpt,
      coverUrl,
      categories,
      tags,
      status = 'draft',
      scheduledFor,
      customSlug
    } = req.body;

    // Generate unique slug
    const slugSource = customSlug && customSlug.trim() ? customSlug : title;
    const slug = await generateUniqueSlug(Post, slugSource);

    // Normalize categories and tags
    const normalizedCategories = Array.isArray(categories)
      ? categories.filter(c => c && c.trim())
      : typeof categories === 'string'
      ? categories.split(',').map(c => c.trim()).filter(Boolean)
      : ['Technology'];

    const normalizedTags = Array.isArray(tags)
      ? tags.filter(t => t && t.trim())
      : typeof tags === 'string'
      ? tags.split(',').map(t => t.trim()).filter(Boolean)
      : [];

    let postStatus = 'draft';
    let publishedAt = null;
    let scheduledDate = null;

    if (status === 'published') {
      postStatus = 'published';
      publishedAt = new Date();
    } else if (status === 'scheduled') {
      postStatus = 'scheduled';
      scheduledDate = scheduledFor ? new Date(scheduledFor) : new Date(Date.now() + 24 * 60 * 60 * 1000);
    }

    const newPost = new Post({
      authorId: req.user._id,
      title: title.trim(),
      slug,
      content,
      excerpt: excerpt.trim(),
      coverUrl: coverUrl || undefined,
      categories: normalizedCategories.length > 0 ? normalizedCategories : ['Technology'],
      tags: normalizedTags,
      status: postStatus,
      scheduledFor: scheduledDate,
      publishedAt
    });

    await newPost.save();
    await newPost.populate('authorId', 'name avatarUrl bio');

    res.status(201).json({
      success: true,
      message: status === 'published' ? 'Article published successfully!' : 'Draft saved successfully!',
      post: newPost.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/posts/:id
 * @desc    Update an existing blog post (author or admin)
 * @access  Private (author or admin)
 */
const updatePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.'
      });
    }

    // Ownership check: only author or admin can update
    const isOwner = post.authorId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only edit your own articles.'
      });
    }

    const {
      title,
      content,
      excerpt,
      coverUrl,
      categories,
      tags,
      status,
      slug: requestedSlug
    } = req.body;

    if (title && title.trim() !== post.title) {
      post.title = title.trim();
      // If user provided a custom slug or wants to re-slugify from updated title
      if (requestedSlug) {
        post.slug = await generateUniqueSlug(Post, requestedSlug, post._id);
      }
    } else if (requestedSlug && requestedSlug !== post.slug) {
      post.slug = await generateUniqueSlug(Post, requestedSlug, post._id);
    }

    if (content !== undefined) post.content = content;
    if (excerpt !== undefined) post.excerpt = excerpt.trim();
    if (coverUrl !== undefined) post.coverUrl = coverUrl;

    if (categories !== undefined) {
      post.categories = Array.isArray(categories)
        ? categories.filter(c => c && c.trim())
        : typeof categories === 'string'
        ? categories.split(',').map(c => c.trim()).filter(Boolean)
        : post.categories;
    }

    if (tags !== undefined) {
      post.tags = Array.isArray(tags)
        ? tags.filter(t => t && t.trim())
        : typeof tags === 'string'
        ? tags.split(',').map(t => t.trim()).filter(Boolean)
        : post.tags;
    }

    // Handle status transitions
    if (status && ['draft', 'scheduled', 'published'].includes(status)) {
      if (status === 'published' && (!post.publishedAt || post.status === 'draft')) {
        post.publishedAt = new Date();
      }
      if (status === 'scheduled' && req.body.scheduledFor) {
        post.scheduledFor = new Date(req.body.scheduledFor);
      }
      post.status = status;
    }

    await post.save();
    await post.populate('authorId', 'name avatarUrl bio role');

    res.status(200).json({
      success: true,
      message: 'Article updated successfully.',
      post: post.toJSON()
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/posts/:id
 * @desc    Delete a blog post (author or admin)
 * @access  Private (author or admin)
 */
const deletePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.'
      });
    }

    // Ownership check
    const isOwner = post.authorId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You can only delete your own articles.'
      });
    }

    await Post.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Post deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/posts/:id/like
 * @desc    Toggle like for current user on a post
 * @access  Private
 */
const toggleLikePost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user._id;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.'
      });
    }

    const likeIndex = post.likes.findIndex(
      likeId => likeId.toString() === userId.toString()
    );

    let isLiked = false;
    if (likeIndex > -1) {
      // Remove like
      post.likes.splice(likeIndex, 1);
      isLiked = false;
    } else {
      // Add like
      post.likes.push(userId);
      isLiked = true;
    }

    await post.save();

    res.status(200).json({
      success: true,
      isLiked,
      likesCount: post.likes.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/posts/:id/bookmark
 * @desc    Toggle bookmark for current user
 * @access  Private
 */
const toggleBookmarkPost = async (req, res, next) => {
  try {
    const { id } = req.params;
    const User = require('../models/User');
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    if (!user.bookmarks) {
      user.bookmarks = [];
    }

    const bookmarkIndex = user.bookmarks.findIndex(
      bId => bId.toString() === id.toString()
    );

    let isBookmarked = false;
    if (bookmarkIndex > -1) {
      user.bookmarks.splice(bookmarkIndex, 1);
      isBookmarked = false;
    } else {
      user.bookmarks.push(id);
      isBookmarked = true;
    }

    await user.save();

    res.status(200).json({
      success: true,
      isBookmarked,
      bookmarksCount: user.bookmarks.length
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/posts/user/bookmarks
 * @desc    Get bookmarked posts for logged in user
 * @access  Private
 */
const getBookmarkedPosts = async (req, res, next) => {
  try {
    const User = require('../models/User');
    const user = await User.findById(req.user._id).populate({
      path: 'bookmarks',
      populate: {
        path: 'authorId',
        select: 'name avatarUrl role'
      }
    });

    res.status(200).json({
      success: true,
      bookmarks: user?.bookmarks || []
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPosts,
  getFeaturedPosts,
  getPostBySlug,
  getAuthorPosts,
  createPost,
  updatePost,
  deletePost,
  toggleLikePost,
  toggleBookmarkPost,
  getBookmarkedPosts
};
