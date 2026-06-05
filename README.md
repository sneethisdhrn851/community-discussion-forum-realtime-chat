# 💬 Community Discussion Forum with Real-Time Chat

A full-stack MERN application where users can create discussion topics, post comments, and chat with each other in real time using Socket.IO.

![Tech Stack](https://img.shields.io/badge/Stack-MERN-blue) ![Socket.IO](https://img.shields.io/badge/RealTime-Socket.IO-green) ![JWT](https://img.shields.io/badge/Auth-JWT-orange)

---

## 🎯 Problem Statement

Online communities need a platform where members can:
- Start topic-based discussions
- Comment and engage with each other
- Communicate in real time without refreshing the page

This project solves that with a complete forum + live chat system.

---

## ✨ Features

### Core Features
- ✅ **User Registration & Login** with JWT authentication
- ✅ **Create, Read, Update, Delete** discussions
- ✅ **Category-based filtering** (Technology, Science, Sports, etc.)
- ✅ **Search** discussions by title/body
- ✅ **Like / Unlike** discussions
- ✅ **Post and Delete** comments
- ✅ **View counter** for discussions
- ✅ **Tag system** for discussions

### Real-Time Features (Socket.IO)
- 🔴 **Live Chat** inside every discussion room
- 👁 **Online user indicators** showing who's active
- ⌨️ **Typing indicator** when someone is typing
- 💾 **Chat history** loaded from MongoDB on join
- 🔔 **Join/Leave notifications**

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js, React Router v6, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-Time | Socket.IO |
| Auth | JWT, bcryptjs |
| HTTP Client | Axios |
| Notifications | react-hot-toast |

---

## 🏗 Architecture

```
Browser (React)
    │
    ├── REST API (HTTP/Axios) ──────► Express Routes
    │                                      │
    └── WebSocket (Socket.IO) ──────► Socket Server
                                          │
                                    MongoDB (Mongoose)
                                    ├── Users
                                    ├── Discussions
                                    ├── Comments
                                    └── Messages
```

---

## 📁 Folder Structure

```
Community-Discussion-Forum-RealTime-Chat/
│
├── client/                     # React frontend
│   ├── public/
│   │   └── index.html          # HTML with Tailwind CDN
│   ├── src/
│   │   ├── components/
│   │   │   └── layout/
│   │   │       └── Navbar.js   # Navigation bar
│   │   ├── context/
│   │   │   └── AuthContext.js  # Global auth state
│   │   ├── pages/
│   │   │   ├── Register.js
│   │   │   ├── Login.js
│   │   │   ├── Dashboard.js
│   │   │   ├── DiscussionList.js
│   │   │   ├── DiscussionDetail.js  # Main page with live chat
│   │   │   ├── CreateDiscussion.js
│   │   │   └── Profile.js
│   │   ├── services/
│   │   │   └── api.js          # All Axios API calls
│   │   ├── sockets/
│   │   │   └── socket.js       # Socket.IO client instance
│   │   ├── App.js              # Routes
│   │   └── index.js            # Entry point
│   └── package.json
│
├── server/                     # Node.js + Express backend
│   ├── models/
│   │   ├── User.js             # User schema + password hashing
│   │   ├── Discussion.js       # Discussion schema
│   │   ├── Comment.js          # Comment schema
│   │   └── Message.js          # Chat message schema
│   ├── controllers/
│   │   ├── authController.js   # Register, login logic
│   │   ├── discussionController.js
│   │   └── commentController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── discussionRoutes.js
│   │   └── commentRoutes.js
│   ├── middleware/
│   │   └── authMiddleware.js   # JWT protect middleware
│   ├── sockets/
│   │   └── chatSocket.js       # Socket.IO event handlers
│   ├── server.js               # App entry point
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register new user |
| POST | `/api/auth/login` | Public | Login user |
| GET | `/api/auth/me` | Private | Get current user |

### Discussions
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/discussions` | Public | List all (with filters) |
| GET | `/api/discussions/:id` | Public | Get single discussion |
| POST | `/api/discussions` | Private | Create discussion |
| PUT | `/api/discussions/:id` | Private | Update (author only) |
| DELETE | `/api/discussions/:id` | Private | Delete (author only) |
| POST | `/api/discussions/:id/like` | Private | Toggle like |

### Comments
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/comments/:discussionId` | Public | Get comments |
| POST | `/api/comments/:discussionId` | Private | Add comment |
| DELETE | `/api/comments/:commentId` | Private | Delete comment |

---

## ⚡ Socket.IO Events

### Client → Server (emit)
| Event | Payload | Description |
|-------|---------|-------------|
| `join_room` | `{ room, userId, username }` | Join a discussion chat room |
| `send_message` | `{ room, text, userId, username }` | Send a chat message |
| `typing` | `{ room, username }` | User is typing |
| `stop_typing` | `{ room }` | User stopped typing |

### Server → Client (on)
| Event | Payload | Description |
|-------|---------|-------------|
| `message_history` | `[messages]` | Past 50 messages on join |
| `receive_message` | `{ message }` | New message broadcast |
| `room_users` | `[users]` | Current online users |
| `user_typing` | `{ username }` | Someone is typing |
| `user_stop_typing` | — | Typing stopped |
| `user_joined` | `{ username }` | User joined announcement |

---

## 🚀 How to Run

### Prerequisites
- Node.js v16+
- MongoDB (local or MongoDB Atlas)
- Git

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/Community-Discussion-Forum-RealTime-Chat.git
cd Community-Discussion-Forum-RealTime-Chat
```

### 2. Setup Backend
```bash
cd server
npm install

# Create .env file
cp .env.example .env
# Edit .env and set MONGO_URI and JWT_SECRET

npm run dev
# Server runs on http://localhost:5000
```

### 3. Setup Frontend
```bash
cd client
npm install
npm start
# App runs on http://localhost:3000
```

### 4. Environment Variables (server/.env)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/community_forum
JWT_SECRET=your_secret_key_here
CLIENT_URL=http://localhost:3000
```

---

## 📸 Screenshots

> Add screenshots in a `/docs/screenshots/` folder

- Register page
- Login page
- Dashboard with stats
- Discussion listing with search/filter
- Discussion detail with comments
- Live chat sidebar with online users
- MongoDB Compass data view

---

## 🎓 Learning Outcomes

- Building REST APIs with Express.js
- JWT authentication and protected routes
- MongoDB schema design with Mongoose
- Real-time bidirectional communication with Socket.IO
- React state management with Context API
- React Router v6 for navigation
- Connecting frontend and backend
- Deploying a full-stack MERN application

---

## 👨‍💻 Author

**[Your Name]**  
Full Stack Developer | MERN Stack  
[GitHub](https://github.com/YOUR_USERNAME) | [LinkedIn](https://linkedin.com/in/YOUR_PROFILE)
