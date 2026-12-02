const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/postController');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { createPostValidator, updatePostValidator } = require('../validators/postValidator');
const { handleValidationErrors } = require('../middleware/validate');
router.get('/', getPosts);
router.get('/featured', getFeaturedPosts);
router.get('/author/mine', requireAuth, requireRole('author', 'admin'), getAuthorPosts);
router.get('/user/bookmarks', requireAuth, getBookmarkedPosts);
router.get('/:slug', optionalAuth, getPostBySlug);
router.post(
  '/',
  requireAuth,
  requireRole('author', 'admin'),
  createPostValidator,
  handleValidationErrors,
  createPost
);

// Post updating (author or admin, ownership enforced in controller)
router.put(
  '/:id',
  requireAuth,
  requireRole('author', 'admin'),
  updatePostValidator,
  handleValidationErrors,
  updatePost
);

// Post deletion (author or admin, ownership enforced in controller)
router.delete(
  '/:id',
  requireAuth,
  requireRole('author', 'admin'),
  deletePost
);

// Toggle like (authenticated reader, author, or admin)
router.post('/:id/like', requireAuth, toggleLikePost);

// Toggle bookmark
router.post('/:id/bookmark', requireAuth, toggleBookmarkPost);

module.exports = router;
