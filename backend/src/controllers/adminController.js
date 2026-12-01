const User = require('../models/User');
const Post = require('../models/Post');
const Comment = require('../models/Comment');

/**
 * @route   GET /api/admin/overview
 * @desc    Get aggregate platform metrics
 * @access  Private (Admin only)
 */
const getPlatformOverview = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalAuthors,
      totalReaders,
      totalPosts,
      publishedPosts,
      draftPosts,
      scheduledPosts,
      totalComments,
      recentUsers,
      recentPosts
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'author' }),
      User.countDocuments({ role: 'reader' }),
      Post.countDocuments(),
      Post.countDocuments({ status: 'published' }),
      Post.countDocuments({ status: 'draft' }),
      Post.countDocuments({ status: 'scheduled' }),
      Comment.countDocuments(),
      User.find().sort({ createdAt: -1 }).limit(5).select('-passwordHash'),
      Post.find().sort({ createdAt: -1 }).limit(5).populate('authorId', 'name email role')
    ]);

    // Calculate total aggregate views
    const viewsAggregate = await Post.aggregate([
      { $group: { _id: null, totalViews: { $sum: '$views' }, totalLikes: { $sum: { $size: '$likes' } } } }
    ]);

    const totalViews = viewsAggregate[0]?.totalViews || 0;
    const totalLikes = viewsAggregate[0]?.totalLikes || 0;

    res.status(200).json({
      success: true,
      metrics: {
        users: {
          total: totalUsers,
          authors: totalAuthors,
          readers: totalReaders
        },
        posts: {
          total: totalPosts,
          published: publishedPosts,
          drafts: draftPosts,
          scheduled: scheduledPosts,
          totalViews,
          totalLikes
        },
        comments: {
          total: totalComments
        }
      },
      recentUsers,
      recentPosts
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/users
 * @desc    Get all users with optional pagination, role filter and search
 * @access  Private (Admin only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const { role, search } = req.query;
    const query = {};

    if (role && ['reader', 'author', 'admin'].includes(role)) {
      query.role = role;
    }

    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } }
      ];
    }

    const [users, totalUsers] = await Promise.all([
      User.find(query)
        .select('-passwordHash')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      users,
      pagination: {
        totalUsers,
        totalPages: Math.ceil(totalUsers / limit) || 1,
        currentPage: page
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/users/:id/role
 * @desc    Update a user's role (reader, author, admin)
 * @access  Private (Admin only)
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!['reader', 'author', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid role. Must be reader, author, or admin.'
      });
    }

    // Prevent admin from removing their own admin status accidentally
    if (req.user._id.toString() === id && role !== 'admin') {
      return res.status(400).json({
        success: false,
        message: 'You cannot demote your own administrator account.'
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { role },
      { new: true, runValidators: true }
    ).select('-passwordHash');

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    res.status(200).json({
      success: true,
      message: `User role updated to ${role} successfully.`,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/users/:id/status
 * @desc    Toggle user account active/suspended status
 * @access  Private (Admin only)
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (req.user._id.toString() === id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot suspend your own account.'
      });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    user.isActive = user.isActive === false ? true : false;
    await user.save();

    res.status(200).json({
      success: true,
      message: `User account ${user.isActive ? 'activated' : 'suspended'} successfully.`,
      user
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/posts
 * @desc    Get all posts across all authors with moderation capabilities
 * @access  Private (Admin only)
 */
const getAllPostsAdmin = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const { status, search } = req.query;
    const query = {};

    if (status && ['draft', 'scheduled', 'published'].includes(status)) {
      query.status = status;
    }

    if (search && search.trim()) {
      const q = search.trim();
      query.$or = [
        { title: { $regex: q, $options: 'i' } },
        { slug: { $regex: q, $options: 'i' } }
      ];
    }

    const [posts, totalPosts] = await Promise.all([
      Post.find(query)
        .populate('authorId', 'name email role avatarUrl')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Post.countDocuments(query)
    ]);

    res.status(200).json({
      success: true,
      posts,
      pagination: {
        totalPosts,
        totalPages: Math.ceil(totalPosts / limit) || 1,
        currentPage: page
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/posts/:id/feature
 * @desc    Toggle post featured state
 * @access  Private (Admin only)
 */
const toggleFeaturePost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const post = await Post.findById(id);
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found.'
      });
    }

    post.isFeatured = !post.isFeatured;
    await post.save();

    res.status(200).json({
      success: true,
      message: `Post ${post.isFeatured ? 'marked as featured' : 'unfeatured'} successfully.`,
      post
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/comments
 * @desc    Get all comments across all articles for moderation
 * @access  Private (Admin only)
 */
const getAllCommentsAdmin = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 20));
    const skip = (page - 1) * limit;

    const [comments, totalComments] = await Promise.all([
      Comment.find()
        .populate('userId', 'name email role avatarUrl')
        .populate('postId', 'title slug')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Comment.countDocuments()
    ]);

    res.status(200).json({
      success: true,
      comments,
      pagination: {
        totalComments,
        totalPages: Math.ceil(totalComments / limit) || 1,
        currentPage: page
      }
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/admin/comments/:id/approve
 * @desc    Toggle comment approval state
 * @access  Private (Admin only)
 */
const toggleApproveComment = async (req, res, next) => {
  try {
    const { id } = req.params;

    const comment = await Comment.findById(id);
    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found.'
      });
    }

    comment.isApproved = !comment.isApproved;
    await comment.save();

    res.status(200).json({
      success: true,
      message: `Comment ${comment.isApproved ? 'approved' : 'hidden'} successfully.`,
      comment
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPlatformOverview,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  getAllPostsAdmin,
  toggleFeaturePost,
  getAllCommentsAdmin,
  toggleApproveComment
};
