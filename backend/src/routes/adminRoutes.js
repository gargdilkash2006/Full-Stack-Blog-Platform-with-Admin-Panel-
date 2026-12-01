const express = require('express');
const router = express.Router();

const {
  getPlatformOverview,
  getAllUsers,
  updateUserRole,
  toggleUserStatus,
  getAllPostsAdmin,
  toggleFeaturePost,
  getAllCommentsAdmin,
  toggleApproveComment
} = require('../controllers/adminController');

const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

// All routes here strictly require admin role
router.use(requireAuth, requireRole('admin'));

router.get('/overview', getPlatformOverview);
router.get('/users', getAllUsers);
router.patch('/users/:id/role', updateUserRole);
router.patch('/users/:id/status', toggleUserStatus);

router.get('/posts', getAllPostsAdmin);
router.patch('/posts/:id/feature', toggleFeaturePost);

router.get('/comments', getAllCommentsAdmin);
router.patch('/comments/:id/approve', toggleApproveComment);

module.exports = router;
