// pages/Dashboard.js

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDiscussions } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0 });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const { data } = await getDiscussions({ limit: 5 });
        setDiscussions(data.discussions);
        setStats({ total: data.total });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const categories = ['General', 'Technology', 'Science', 'Sports', 'Entertainment', 'Other'];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl p-6 shadow-lg">
        <h1 className="text-2xl font-bold">Welcome back, {user?.username}! 👋</h1>
        <p className="text-indigo-100 mt-1">Ready to join the conversation?</p>
        <div className="mt-4 flex gap-3">
          <Link
            to="/create"
            className="bg-white text-indigo-700 px-4 py-2 rounded-lg font-semibold text-sm hover:bg-indigo-50 transition"
          >
            + Create Discussion
          </Link>
          <Link
            to="/discussions"
            className="border border-white text-white px-4 py-2 rounded-lg font-semibold text-sm hover:bg-white/10 transition"
          >
            Browse All
          </Link>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Discussions', value: stats.total, icon: '📝' },
          { label: 'Categories', value: 6, icon: '🏷️' },
          { label: 'Live Chat', value: 'Active', icon: '🟢' },
          { label: 'Your Posts', value: '∞', icon: '✍️' },
        ].map((stat) => (
          <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="text-2xl mb-1">{stat.icon}</div>
            <div className="text-xl font-bold text-gray-800">{stat.value}</div>
            <div className="text-xs text-gray-500">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Two column layout */}
      <div className="grid md:grid-cols-3 gap-6">
        {/* Recent Discussions */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-gray-800">Recent Discussions</h2>
              <Link to="/discussions" className="text-indigo-600 text-sm hover:underline">View all →</Link>
            </div>

            {loading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse h-16 bg-gray-100 rounded-lg" />
                ))}
              </div>
            ) : discussions.length === 0 ? (
              <div className="text-center py-8 text-gray-400">
                <p className="text-4xl mb-2">💬</p>
                <p>No discussions yet. Be the first!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {discussions.map((d) => (
                  <Link
                    key={d._id}
                    to={`/discussions/${d._id}`}
                    className="block p-3 border border-gray-100 rounded-lg hover:border-indigo-200 hover:bg-indigo-50 transition"
                  >
                    <div className="flex justify-between items-start">
                      <h3 className="font-medium text-gray-800 text-sm line-clamp-1">{d.title}</h3>
                      <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full ml-2 shrink-0">
                        {d.category}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span>👤 {d.author?.username}</span>
                      <span>👁 {d.views} views</span>
                      <span>❤️ {d.likes?.length || 0}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Categories */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-5">
            <h2 className="text-lg font-bold text-gray-800 mb-3">Browse Categories</h2>
            <div className="space-y-1">
              {categories.map((cat) => (
                <Link
                  key={cat}
                  to={`/discussions?category=${cat}`}
                  className="flex items-center justify-between px-3 py-2 rounded-lg hover:bg-indigo-50 transition text-sm text-gray-700"
                >
                  <span>{cat}</span>
                  <span>→</span>
                </Link>
              ))}
            </div>
          </div>

          {/* Quick Start */}
          <div className="bg-indigo-50 rounded-xl p-5 border border-indigo-100">
            <h3 className="font-bold text-indigo-800 mb-2">🚀 Quick Start</h3>
            <ul className="text-xs text-indigo-700 space-y-1">
              <li>✅ Create a discussion topic</li>
              <li>✅ Comment on existing posts</li>
              <li>✅ Open the live chat in any discussion</li>
              <li>✅ Like posts you enjoy</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
