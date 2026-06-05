// services/api.js
// All API calls in one place — easy to maintain and change base URL

import axios from 'axios';

const API = axios.create({
  baseURL: '/api', // Uses React proxy to http://localhost:5000
});

// Attach token to every request automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ──────────────────────────────────────────────────────────────────────
export const registerUser  = (data)  => API.post('/auth/register', data);
export const loginUser     = (data)  => API.post('/auth/login', data);
export const getMe         = ()      => API.get('/auth/me');

// ── Discussions ───────────────────────────────────────────────────────────────
export const getDiscussions     = (params) => API.get('/discussions', { params });
export const getDiscussionById  = (id)     => API.get(`/discussions/${id}`);
export const createDiscussion   = (data)   => API.post('/discussions', data);
export const updateDiscussion   = (id, d)  => API.put(`/discussions/${id}`, d);
export const deleteDiscussion   = (id)     => API.delete(`/discussions/${id}`);
export const toggleLike         = (id)     => API.post(`/discussions/${id}/like`);

// ── Comments ──────────────────────────────────────────────────────────────────
export const getComments        = (discussionId) => API.get(`/comments/${discussionId}`);
export const addComment         = (discussionId, data) => API.post(`/comments/${discussionId}`, data);
export const deleteComment      = (commentId)    => API.delete(`/comments/${commentId}`);
