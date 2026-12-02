const Comment = require('../models/Comment');

/**
 * @route   
 * @desc    
 * @access 
 */
const getCommentsByPost = async (req, res, next) => {
  try {
    const { id } = req.params;

    const comments = await Comment.find({ postId: id, isApproved: true })
      .populate('userId', 'name avatarUrl role')
      .sort({ createdAt: 1 })
      .lean();


    const commentMap = {};
    const topLevelComments = [];

    comments.forEach(c => {
      c.replies = [];
      commentMap[c._id.toString()] = c;
    });

    comments.forEach(c => {
      if (c.parentId && commentMap[c.parentId.toString()]) {
        commentMap[c.parentId.toString()].replies.push(c);
      } else {
        topLevelComments.push(c);
      }
    });

    topLevelComments.reverse();

    res.status(200).json({
      success: true,
      comments: topLevelComments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   
 * @desc    
 * @access  
 */
const addComment = async (req, res, next) => {
  try {
    const { postId, body, parentId } = req.body;

    if (!postId || !body || !body.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Post ID and comment text are required.'
      });
    }

    const comment = await Comment.create({
      postId,
      userId: req.user._id,
      parentId: parentId || null,
      body: body.trim(),
      isApproved: true
    });

    await comment.populate('userId', 'name avatarUrl role');

    res.status(201).json({
      success: true,
      message: 'Comment added successfully.',
      comment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route 
 * @desc    
 * @access  
 */
const deleteComment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const comment = await Comment.findById(id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: 'Comment not found.'
      });
    }

    const isCommentOwner = comment.userId.toString() === req.user._id.toString();
    const isAdmin = req.user.role === 'admin';

    if (!isCommentOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: You cannot delete this comment.'
      });
    }

    await Comment.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Comment deleted successfully.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCommentsByPost,
  addComment,
  deleteComment
};
