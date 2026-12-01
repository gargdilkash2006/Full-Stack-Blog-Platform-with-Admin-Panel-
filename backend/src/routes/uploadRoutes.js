const express = require('express');
const router = express.Router();
const uploadMedia = require('../middleware/uploadMedia');
const { requireAuth } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');

/**
 * @route   POST /api/uploads/image
 * @desc    Upload an article cover or markdown inline image
 * @access  Protected (Author or Admin)
 */
router.post(
  '/image',
  requireAuth,
  requireRole('author', 'admin'),
  uploadMedia.single('image'),
  (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'No image file provided.'
        });
      }

      // Generate accessible URL
      const host = req.get('host');
      const protocol = req.protocol;
      const imageUrl = `${protocol}://${host}/uploads/media/${req.file.filename}`;

      return res.status(200).json({
        success: true,
        message: 'Image uploaded successfully.',
        imageUrl,
        filename: req.file.filename,
        size: req.file.size
      });
    } catch (error) {
      console.error('[Upload Error]', error);
      return res.status(500).json({
        success: false,
        message: error.message || 'Image upload failed.'
      });
    }
  }
);

module.exports = router;
