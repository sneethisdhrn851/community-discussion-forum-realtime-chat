// pages/CreateDiscussion.js

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createDiscussion } from '../services/api';
import toast from 'react-hot-toast';

const categories = ['General', 'Technology', 'Science', 'Sports', 'Entertainment', 'Other'];

const CreateDiscussion = () => {
  const [form, setForm] = useState({ title: '', body: '', category: 'General', tags: '' });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.title.length < 5) return toast.error('Title must be at least 5 characters');
    if (form.body.length < 10) return toast.error('Body must be at least 10 characters');

    setLoading(true);
    try {
      // Convert tags string to array
      const tagsArray = form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const { data } = await createDiscussion({
        title: form.title,
        body: form.body,
        category: form.category,
        tags: tagsArray,
      });

      toast.success('Discussion created! 🎉');
      navigate(`/discussions/${data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create discussion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-1">Create a Discussion</h1>
        <p className="text-gray-400 text-sm mb-6">Share your thoughts with the community</p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Title <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              name="title"
              placeholder="What's on your mind?"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={150}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{form.title.length}/150</p>
          </div>

          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 bg-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Body */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Body <span className="text-red-400">*</span>
            </label>
            <textarea
              name="body"
              placeholder="Describe your topic in detail..."
              value={form.body}
              onChange={handleChange}
              required
              rows={6}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags <span className="text-gray-400 font-normal">(optional, comma-separated)</span>
            </label>
            <input
              type="text"
              name="tags"
              placeholder="e.g. react, nodejs, webdev"
              value={form.tags}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>

          {/* Preview of tags */}
          {form.tags && (
            <div className="flex flex-wrap gap-1">
              {form.tags.split(',').map((t) => t.trim()).filter(Boolean).map((tag) => (
                <span key={tag} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
            >
              {loading ? 'Posting...' : '🚀 Post Discussion'}
            </button>
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="px-5 py-3 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 transition text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateDiscussion;
