import api from './api';

export const adminService = {
  // Platform aggregate metrics
  async getOverview() {
    const response = await api.get('/admin/overview');
    return response.data;
  },

  // Users management
  async getUsers({ page = 1, limit = 20, role = '', search = '' } = {}) {
    const params = new URLSearchParams();
    if (page) params.append('page', page);
    if (limit) params.append('limit', limit);
    if (role && role !== 'all') params.append('role', role);
    if (search) params.append('search', search);

    const response = await api.get(`/admin/users?${params.toString()}`);
    return response.data;
  },

  async updateUserRole(userId, role) {
    const response = await api.patch(`/admin/users/${userId}/role`, { role });
    return response.data;
  },

  async toggleUserStatus(userId) {
    const response = await api.patch(`/admin/users/${userId}/status`);
    return response.data;
  },

  // Sitewide Posts management
  async getPosts({ page = 1, limit = 20, status = '', search = '' } = {}) {
    const params = new URLSearchParams();
    if (page) params.append('page', page);
    if (limit) params.append('limit', limit);
    if (status && status !== 'all') params.append('status', status);
    if (search) params.append('search', search);

    const response = await api.get(`/admin/posts?${params.toString()}`);
    return response.data;
  },

  async toggleFeaturePost(postId) {
    const response = await api.patch(`/admin/posts/${postId}/feature`);
    return response.data;
  },

  // Comments moderation
  async getComments({ page = 1, limit = 20 } = {}) {
    const params = new URLSearchParams();
    if (page) params.append('page', page);
    if (limit) params.append('limit', limit);

    const response = await api.get(`/admin/comments?${params.toString()}`);
    return response.data;
  },

  async toggleApproveComment(commentId) {
    const response = await api.patch(`/admin/comments/${commentId}/approve`);
    return response.data;
  }
};
