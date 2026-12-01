const slugifyLib = require('slugify');

/**
 * Clean and format a string into a URL-friendly slug
 * @param {string} text - Title or raw string
 * @returns {string} Clean URL slug
 */
function createBaseSlug(text) {
  if (!text) return 'untitled-post';
  return slugifyLib(text, {
    lower: true,
    strict: true,
    trim: true,
    remove: /[*+~.()'"!:@]/g
  }) || 'untitled-post';
}

/**
 * Ensures slug is unique in MongoDB Post collection.
 * If slug exists, appends incremental numeric suffix: 'my-post-1', 'my-post-2'
 * @param {Model} PostModel - Mongoose Post model
 * @param {string} rawSlugOrTitle - Title or requested slug
 * @param {string|null} currentPostId - Post ID if updating, to avoid colliding with itself
 * @returns {Promise<string>} Unique slug
 */
async function generateUniqueSlug(PostModel, rawSlugOrTitle, currentPostId = null) {
  const baseSlug = createBaseSlug(rawSlugOrTitle);
  let candidateSlug = baseSlug;
  let counter = 1;

  while (true) {
    const query = { slug: candidateSlug };
    if (currentPostId) {
      query._id = { $ne: currentPostId };
    }

    const existing = await PostModel.findOne(query).select('_id').lean();
    if (!existing) {
      return candidateSlug;
    }

    candidateSlug = `${baseSlug}-${counter}`;
    counter++;
  }
}

module.exports = {
  createBaseSlug,
  generateUniqueSlug
};
