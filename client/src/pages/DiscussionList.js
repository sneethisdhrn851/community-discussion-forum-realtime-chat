// pages/DiscussionList.js

import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getDiscussions } from '../services/api';

const categories = ['All', 'General', 'Technology', 'Science', 'Sports', 'Entertainment', 'Other'];

const DiscussionList = () => {
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);

  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');

  const fetchDiscussions = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (search) params.search = search;
      if (category && category !== 'All') params.category = category;

      const { data } = await getDiscussions(params);
      setDiscussions(data.discussions);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDiscussions(); }, [page, category]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchDiscussions();
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Discussions</h1>
        <Link to="/create" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition text-center">
          + New Discussion
        </Link>
      </div>

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <input
          type="text"
          placeholder="Search discussions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
        />
        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-indigo-700 transition">
          Search
        </button>
      </form>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => { setCategory(cat); setPage(1); }}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition ${
              category === cat
                ? 'bg-indigo-600 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-indigo-100'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Discussion Cards */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="animate-pulse bg-white rounded-xl h-24 border border-gray-100" />
          ))}
        </div>
      ) : discussions.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-5xl mb-3">🔍</p>
          <p className="text-lg">No discussions found</p>
          <Link to="/create" className="text-indigo-600 text-sm hover:underline mt-2 inline-block">
            Start one!
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {discussions.map((d) => (
            <Link
              key={d._id}
              to={`/discussions/${d._id}`}
              className="block bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:border-indigo-300 hover:shadow-md transition"
            >
              <div className="flex justify-between items-start gap-2">
                <h2 className="font-semibold text-gray-800 text-base line-clamp-2">{d.title}</h2>
                <span className="shrink-0 text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-medium">
                  {d.category}
                </span>
              </div>
              <p className="text-gray-500 text-sm mt-1 line-clamp-2">{d.body}</p>
              <div className="flex flex-wrap gap-4 mt-3 text-xs text-gray-400">
                <span className="font-medium text-gray-600">👤 {d.author?.username}</span>
                <span>📅 {formatDate(d.createdAt)}</span>
                <span>👁 {d.views} views</span>
                <span>❤️ {d.likes?.length || 0} likes</span>
                <span className="ml-auto text-indigo-500 font-medium">💬 Open Chat →</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 pt-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-lg text-sm font-medium transition ${
                p === page ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-indigo-100'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default DiscussionList;
