// pages/Profile.js

import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user } = useAuth();

  if (!user) return null;

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
        {/* Avatar */}
        <div className="text-center mb-6">
          <div className="w-20 h-20 bg-indigo-600 text-white text-3xl font-bold rounded-full flex items-center justify-center mx-auto">
            {user.username[0].toUpperCase()}
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mt-3">{user.username}</h2>
          <p className="text-gray-500 text-sm">{user.email}</p>
        </div>

        {/* Info */}
        <div className="space-y-3 text-sm">
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <span className="text-lg">👤</span>
            <div>
              <p className="font-medium text-gray-700">Username</p>
              <p className="text-gray-500">{user.username}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <span className="text-lg">📧</span>
            <div>
              <p className="font-medium text-gray-700">Email</p>
              <p className="text-gray-500">{user.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
            <span className="text-lg">📅</span>
            <div>
              <p className="font-medium text-gray-700">Member Since</p>
              <p className="text-gray-500">
                {new Date(user.createdAt).toLocaleDateString('en-US', {
                  month: 'long', day: 'numeric', year: 'numeric',
                })}
              </p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex gap-3">
          <Link
            to="/create"
            className="flex-1 text-center bg-indigo-600 text-white py-2.5 rounded-xl font-semibold hover:bg-indigo-700 transition text-sm"
          >
            + New Discussion
          </Link>
          <Link
            to="/discussions"
            className="flex-1 text-center border border-gray-300 text-gray-700 py-2.5 rounded-xl font-semibold hover:bg-gray-50 transition text-sm"
          >
            Browse Posts
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Profile;
