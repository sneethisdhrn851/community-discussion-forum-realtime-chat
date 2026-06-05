// components/layout/Navbar.js

import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  return (
    <nav className="bg-indigo-700 text-white shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-3 flex justify-between items-center">
        {/* Logo */}
        <Link to="/dashboard" className="flex items-center gap-2 text-xl font-bold hover:text-indigo-200 transition">
          💬 CommunityForum
        </Link>

        {/* Nav Links */}
        <div className="flex items-center gap-4">
          <Link to="/discussions" className="hover:text-indigo-200 transition text-sm font-medium">
            Discussions
          </Link>

          {user ? (
            <>
              <Link to="/create" className="bg-white text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-indigo-100 transition">
                + New Post
              </Link>
              <Link to="/profile" className="flex items-center gap-1 hover:text-indigo-200 transition text-sm">
                👤 {user.username}
              </Link>
              <button onClick={handleLogout} className="text-sm hover:text-red-300 transition">
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm hover:text-indigo-200 transition">Login</Link>
              <Link to="/register" className="bg-white text-indigo-700 px-3 py-1.5 rounded-lg text-sm font-semibold hover:bg-indigo-100 transition">
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
