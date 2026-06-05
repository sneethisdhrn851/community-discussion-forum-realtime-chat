// pages/DiscussionDetail.js
// The main page — shows discussion, comments, AND the real-time chat sidebar

import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import socket from '../sockets/socket';
import {
  getDiscussionById,
  getComments,
  addComment,
  deleteComment,
  deleteDiscussion,
  toggleLike,
} from '../services/api';
import toast from 'react-hot-toast';

const DiscussionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Discussion & Comments state
  const [discussion, setDiscussion] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loadingDiscussion, setLoadingDiscussion] = useState(true);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUser, setTypingUser] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [chatOpen, setChatOpen] = useState(true);

  const messagesEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);

  // ─── Fetch discussion + comments ────────────────────────────────────────────
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [discRes, commRes] = await Promise.all([
          getDiscussionById(id),
          getComments(id),
        ]);
        setDiscussion(discRes.data);
        setComments(commRes.data);
      } catch (err) {
        toast.error('Discussion not found');
        navigate('/discussions');
      } finally {
        setLoadingDiscussion(false);
      }
    };
    fetchData();
  }, [id]);

  // ─── Socket.IO setup ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!user) return;

    // Connect and join the room for this discussion
    socket.connect();
    socket.emit('join_room', { room: id, userId: user._id, username: user.username });

    // Listen for chat history (loaded from DB on join)
    socket.on('message_history', (history) => {
      setMessages(history);
    });

    // Listen for incoming messages
    socket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
    });

    // Typing indicators
    socket.on('user_typing', ({ username }) => {
      setTypingUser(username);
      setIsTyping(true);
    });
    socket.on('user_stop_typing', () => {
      setIsTyping(false);
      setTypingUser('');
    });

    // Online users list
    socket.on('room_users', (users) => {
      setOnlineUsers(users);
    });

    // Cleanup on unmount
    return () => {
      socket.off('message_history');
      socket.off('receive_message');
      socket.off('user_typing');
      socket.off('user_stop_typing');
      socket.off('room_users');
      socket.disconnect();
    };
  }, [id, user]);

  // Auto-scroll chat to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ─── Chat send message ────────────────────────────────────────────────────────
  const sendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !user) return;

    socket.emit('send_message', {
      room: id,
      text: chatInput.trim(),
      userId: user._id,
      username: user.username,
    });

    socket.emit('stop_typing', { room: id });
    setChatInput('');
  };

  // Typing indicator with debounce
  const handleChatInput = (e) => {
    setChatInput(e.target.value);

    socket.emit('typing', { room: id, username: user?.username });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit('stop_typing', { room: id });
    }, 1500);
  };

  // ─── Comments ────────────────────────────────────────────────────────────────
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const { data } = await addComment(id, { text: commentText });
      setComments((prev) => [...prev, data]);
      setCommentText('');
      toast.success('Comment posted!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post comment');
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('Delete this comment?')) return;
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c._id !== commentId));
      toast.success('Comment deleted');
    } catch (err) {
      toast.error('Could not delete comment');
    }
  };

  // ─── Like discussion ──────────────────────────────────────────────────────────
  const handleLike = async () => {
    if (!user) return toast.error('Login to like!');
    try {
      const { data } = await toggleLike(id);
      setDiscussion((prev) => ({
        ...prev,
        likes: data.isLiked
          ? [...(prev.likes || []), user._id]
          : (prev.likes || []).filter((l) => l !== user._id),
      }));
    } catch (err) {
      toast.error('Failed to like');
    }
  };

  // ─── Delete discussion ────────────────────────────────────────────────────────
  const handleDelete = async () => {
    if (!window.confirm('Delete this discussion and all its comments?')) return;
    try {
      await deleteDiscussion(id);
      toast.success('Discussion deleted');
      navigate('/discussions');
    } catch (err) {
      toast.error('Could not delete');
    }
  };

  const formatTime = (dateStr) => {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  if (loadingDiscussion) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="h-10 bg-gray-200 rounded-xl w-3/4" />
        <div className="h-40 bg-gray-200 rounded-xl" />
      </div>
    );
  }

  if (!discussion) return null;

  const isLiked = discussion.likes?.includes(user?._id);
  const isAuthor = user && discussion.author?._id === user._id;

  return (
    <div className="flex gap-6">
      {/* ── Main Content ─────────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0 space-y-5">
        {/* Discussion Header */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-medium">
                {discussion.category}
              </span>
              <h1 className="text-xl font-bold text-gray-900 mt-2">{discussion.title}</h1>
              <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                <span>👤 {discussion.author?.username}</span>
                <span>📅 {formatDate(discussion.createdAt)}</span>
                <span>👁 {discussion.views} views</span>
              </div>
            </div>

            {isAuthor && (
              <button onClick={handleDelete} className="text-red-400 hover:text-red-600 text-sm font-medium transition">
                🗑 Delete
              </button>
            )}
          </div>

          <p className="mt-4 text-gray-700 leading-relaxed whitespace-pre-wrap">{discussion.body}</p>

          {/* Tags */}
          {discussion.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {discussion.tags.map((tag) => (
                <span key={tag} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Like Button */}
          <button
            onClick={handleLike}
            className={`mt-4 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium transition ${
              isLiked
                ? 'bg-red-100 text-red-600'
                : 'bg-gray-100 text-gray-600 hover:bg-red-100 hover:text-red-600'
            }`}
          >
            ❤️ {discussion.likes?.length || 0} {isLiked ? 'Liked' : 'Like'}
          </button>
        </div>

        {/* Comments Section */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-gray-800 mb-4">
            💬 Comments ({comments.length})
          </h2>

          {/* Add Comment Form */}
          {user ? (
            <form onSubmit={handleAddComment} className="mb-5">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                rows={3}
                className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400 resize-none"
              />
              <button
                type="submit"
                className="mt-2 bg-indigo-600 text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-indigo-700 transition"
              >
                Post Comment
              </button>
            </form>
          ) : (
            <p className="text-sm text-gray-500 mb-4">
              <a href="/login" className="text-indigo-600 hover:underline">Sign in</a> to comment.
            </p>
          )}

          {/* Comments List */}
          {comments.length === 0 ? (
            <p className="text-gray-400 text-sm text-center py-4">No comments yet. Start the conversation!</p>
          ) : (
            <div className="space-y-3">
              {comments.map((comment) => (
                <div key={comment._id} className="flex gap-3">
                  <div className="w-8 h-8 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                    {comment.author?.username?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-xl px-4 py-3">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-semibold text-gray-800">{comment.author?.username}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">{formatDate(comment.createdAt)}</span>
                        {user && comment.author?._id === user._id && (
                          <button onClick={() => handleDeleteComment(comment._id)} className="text-red-400 hover:text-red-600 text-xs">✕</button>
                        )}
                      </div>
                    </div>
                    <p className="text-gray-700 text-sm">{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Live Chat Sidebar ─────────────────────────────────────────────────── */}
      <div className="w-80 shrink-0 hidden lg:flex flex-col">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col h-[80vh] sticky top-4">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-gray-800 text-sm">🔴 Live Chat</h3>
              <p className="text-xs text-gray-400 mt-0.5">{onlineUsers.length} online</p>
            </div>
            {/* Online users indicator */}
            <div className="flex -space-x-1">
              {onlineUsers.slice(0, 4).map((u, i) => (
                <div
                  key={i}
                  className="w-6 h-6 bg-indigo-500 text-white text-xs rounded-full flex items-center justify-center border-2 border-white"
                  title={u.username}
                >
                  {u.username?.[0]?.toUpperCase()}
                </div>
              ))}
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-2 chat-messages">
            {messages.length === 0 && (
              <p className="text-center text-gray-400 text-xs mt-4">No messages yet. Say hello! 👋</p>
            )}
            {messages.map((msg, i) => {
              const isOwn = msg.sender?._id === user?._id || msg.sender === user?._id;
              return (
                <div key={msg._id || i} className={`flex flex-col ${isOwn ? 'items-end' : 'items-start'}`}>
                  {!isOwn && (
                    <span className="text-xs text-gray-500 mb-0.5 px-1">{msg.sender?.username}</span>
                  )}
                  <div
                    className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm ${
                      isOwn
                        ? 'bg-indigo-600 text-white rounded-br-sm'
                        : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>
                  <span className="text-xs text-gray-400 px-1 mt-0.5">{formatTime(msg.createdAt)}</span>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isTyping && (
              <div className="flex items-center gap-1 text-gray-400 text-xs">
                <span>{typingUser} is typing</span>
                <span className="animate-bounce">...</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          {user ? (
            <form onSubmit={sendMessage} className="p-3 border-t border-gray-100 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={handleChatInput}
                placeholder="Type a message..."
                className="flex-1 border border-gray-200 rounded-full px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              <button type="submit" className="bg-indigo-600 text-white px-3 py-2 rounded-full text-sm hover:bg-indigo-700 transition">
                ➤
              </button>
            </form>
          ) : (
            <div className="p-3 text-center text-xs text-gray-400 border-t border-gray-100">
              <a href="/login" className="text-indigo-600">Login</a> to chat
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DiscussionDetail;
