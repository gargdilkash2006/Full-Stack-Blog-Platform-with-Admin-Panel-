import api from './api';

export const postService = {
  // Public blog listing with optional query params
  async getPosts({ page = 1, limit = 9, category = '', tag = '', search = '' } = {}) {
    const params = new URLSearchParams();
    if (page) params.append('page', page);
    if (limit) params.append('limit', limit);
    if (category && category !== 'All') params.append('category', category);
    if (tag) params.append('tag', tag);
    if (search) params.append('search', search);

    const response = await api.get(`/posts?${params.toString()}`);
    return response.data;
  },

  // Featured articles for hero section
  async getFeaturedPosts() {
    const response = await api.get('/posts/featured');
    return response.data;
  },

  // Public single post by slug
  async getPostBySlug(slug) {
    const response = await api.get(`/posts/${slug}`);
    return response.data;
  },

  // Author dashboard posts & metrics
  async getAuthorPosts() {
    const response = await api.get('/posts/author/mine');
    return response.data;
  },

  // Create new post (draft or published)
  async createPost(postData) {
    const response = await api.post('/posts', postData);
    return response.data;
  },

  // Update existing post
  async updatePost(id, postData) {
    const response = await api.put(`/posts/${id}`, postData);
    return response.data;
  },

  // Delete post
  async deletePost(id) {
    const response = await api.delete(`/posts/${id}`);
    return response.data;
  },

  // Toggle like
  async toggleLikePost(id) {
    const response = await api.post(`/posts/${id}/like`);
    return response.data;
  },

  // Comments
  async getPostComments(postId) {
    const response = await api.get(`/posts/${postId}/comments`);
    return response.data;
  },

  async addComment(commentData) {
    const response = await api.post('/comments', commentData);
    return response.data;
  },

  async deleteComment(id) {
    const response = await api.delete(`/comments/${id}`);
    return response.data;
  },

  // Bookmarks
  async toggleBookmarkPost(id) {
    const response = await api.post(`/posts/${id}/bookmark`);
    return response.data;
  },

  async getBookmarkedPosts() {
    const response = await api.get('/posts/user/bookmarks');
    return response.data;
  },

  // Media / Cover Image Upload
  async uploadMedia(file) {
    const formData = new FormData();
    formData.append('image', file);
    const response = await api.post('/uploads/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};
