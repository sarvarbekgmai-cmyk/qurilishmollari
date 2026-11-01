import API from './axios';

// Auth API
export const authAPI = {
  register: (data) => API.post('/auth/register', data),
  login: (data) => API.post('/auth/login', data),
  getMe: () => API.get('/auth/me'),
  updateProfile: (data) => API.put('/auth/profile', data),
  changePassword: (data) => API.put('/auth/change-password', data),
};

// Listings API
export const listingsAPI = {
  getAll: (params) => API.get('/listings', { params }),
  getOne: (id) => API.get(`/listings/${id}`),
  create: (data) => API.post('/listings', data),
  update: (id, data) => API.put(`/listings/${id}`, data),
  delete: (id) => API.delete(`/listings/${id}`),
  toggleSave: (id) => API.post(`/listings/${id}/save`),
  getMy: (params) => API.get('/listings/my', { params }),
  getSaved: () => API.get('/listings/saved'),
  getStats: () => API.get('/listings/stats'),
};

// Upload API
export const uploadAPI = {
  uploadImages: (formData) => API.post('/upload/images', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteImage: (publicId) => API.delete('/upload/image', { data: { publicId } }),
};

// Messages API
export const messagesAPI = {
  send: (data) => API.post('/messages', data),
  getConversations: () => API.get('/messages/conversations'),
  getMessages: (userId) => API.get(`/messages/${userId}`),
  getUnreadCount: () => API.get('/messages/unread'),
};

// Admin API
export const adminAPI = {
  getStats: () => API.get('/admin/stats'),
  getUsers: (params) => API.get('/admin/users', { params }),
  getListings: (params) => API.get('/admin/listings', { params }),
  toggleBlock: (id) => API.put(`/admin/users/${id}/block`),
  changeRole: (id, role) => API.put(`/admin/users/${id}/role`, { role }),
  deleteUser: (id) => API.delete(`/admin/users/${id}`),
  updateListingStatus: (id, status) => API.put(`/admin/listings/${id}/status`, { status }),
  deleteListing: (id) => API.delete(`/admin/listings/${id}`),
};

// User API
export const userAPI = {
  getProfile: (id) => API.get(`/users/${id}`),
};
