const path = require('path');
const fs = require('fs');
const multer = require('multer');

// Configure storage directory for article images / covers
const mediaUploadDir = path.join(__dirname, '../../uploads/media');

if (!fs.existsSync(mediaUploadDir)) {
  fs.mkdirSync(mediaUploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, mediaUploadDir);
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `media-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
  if (allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only JPG, JPEG, PNG, WebP, and GIF images are supported.'), false);
  }
};

const uploadMedia = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10 MB limit for article covers & media
  },
  fileFilter
});

module.exports = uploadMedia;
