// App.js — All routes defined here

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar from './components/layout/Navbar';
import Register from './pages/Register';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DiscussionList from './pages/DiscussionList';
import DiscussionDetail from './pages/DiscussionDetail';
import CreateDiscussion from './pages/CreateDiscussion';
import Profile from './pages/Profile';

// PrivateRoute: redirect to login if not authenticated
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex justify-center items-center h-screen text-gray-500">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-6xl mx-auto px-4 py-6">
          <Routes>
            <Route path="/"               element={<Navigate to="/dashboard" />} />
            <Route path="/register"       element={<Register />} />
            <Route path="/login"          element={<Login />} />
            <Route path="/dashboard"      element={<PrivateRoute><Dashboard /></PrivateRoute>} />
            <Route path="/discussions"    element={<DiscussionList />} />
            <Route path="/discussions/:id" element={<DiscussionDetail />} />
            <Route path="/create"         element={<PrivateRoute><CreateDiscussion /></PrivateRoute>} />
            <Route path="/profile"        element={<PrivateRoute><Profile /></PrivateRoute>} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;
