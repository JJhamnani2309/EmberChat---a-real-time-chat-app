# EmberChat - Fullstack Real-Time Chat Application 🚀

Your modern, real-time chat application built with the MERN stack and Socket.io. EmberChat offers a beautifully crafted UI, seamless messaging, and secure authentication to keep your conversations private and vibrant.

## Features
- **Real-Time Messaging**: Send and receive messages instantly using Socket.io
- **Secure Authentication**: Traditional Email/Password login with JWT, plus seamless Google and GitHub OAuth integrations
- **Online Presence**: See who's online right now with real-time status indicators
- **Rich Media & Emojis**: Express yourself better with an integrated emoji picker and file upload support
- **Beautiful UI/UX**: A highly responsive, modern design crafted with Tailwind CSS for both desktop and mobile viewing
- **Dark/Light Mode**: Thoughtfully designed themes adhering to the EmberChat Design System

## Tech Stack
- **Backend**: Node.js, Express.js
- **Frontend**: React 19 (via Vite), React Router DOM
- **Real-Time & Websockets**: Socket.io & Socket.io-client
- **Database**: MongoDB & Mongoose
- **Authentication**: JSON Web Tokens (JWT), Passport.js (Google/GitHub OAuth), Bcrypt
- **Styling**: Tailwind CSS v4
- **Utilities**: Axios, Multer (File Uploads), Emoji Picker React

## Prerequisites
- Node.js (v16+ recommended)
- npm or yarn
- A MongoDB database (local or MongoDB Atlas)
- Google & GitHub OAuth credentials (optional, for social login)

## Installation & Setup

### Backend Setup

1. **Clone the repository**
```bash
git clone <your-repo-url>
cd Chat_app
```

2. **Navigate to the server directory and install dependencies**
```bash
cd server
npm install
# Go grab a coffee, this might take a minute
```

3. **Set up environment variables**
Create a `.env` file in the `server` directory and add your credentials:
```env
PORT=5000
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/chatapp
JWT_SECRET=your_super_secret_jwt_key
FRONTEND_URL=http://localhost:5173

# Google OAuth (Optional)
# GOOGLE_CLIENT_ID=
# GOOGLE_CLIENT_SECRET=

# GitHub OAuth (Optional)
# GITHUB_CLIENT_ID=
# GITHUB_CLIENT_SECRET=
```

4. **Start the development server**
```bash
npm run dev
# Backend is now alive at http://localhost:5000/
```

### Frontend Setup

1. **Navigate to frontend directory**
Open a new terminal window and navigate to the client folder.
```bash
cd client
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file**
Create a `.env` file in the `client` directory:
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```
*(Note: Adjust the URLs if you are running the backend on a different port or network test IP).*

4. **Start the development server**
```bash
npm run dev
# Frontend is now alive at http://localhost:5173/
```

## API Endpoints

### Authentication

**Register User**
`POST /api/auth/register`
```json
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "securepassword123"
}
```

**Login**
`POST /api/auth/login`
```json
{
  "email": "test@example.com",
  "password": "securepassword123"
}
```

**Get Current User**
`GET /api/auth/me`
*Authorization Requirement:* Valid JWT in Cookies or Header

### Users & Chat

**Get All Users (for Sidebar)**
`GET /api/users`
*Authorization Requirement:* Valid JWT

**Get Messages**
`GET /api/messages/:id`
*Authorization Requirement:* Valid JWT

**Send Message**
`POST /api/messages/send/:id`
*Authorization Requirement:* Valid JWT

*(Note: Most messaging operations are handled via real-time Socket.io events).*

## Usage Flow
1. **Register/Login**: Create an account or login securely.
2. **Access Dashboard**: View the beautiful, responsive main chat interface.
3. **Find Friends**: See other registered users in the sidebar.
4. **Start Chatting**: Click on a user to start a real-time conversation.
5. **Send Rich Content**: Send text, emojis, or upload files within the chat.
6. **Presence Checking**: Instantly see when your friends come online or go offline.

## Project Structure
```text
Chat_app/
├── server/                  # Backend Node/Express app
│   ├── config/              # DB and other configurations
│   ├── controllers/         # Request handling logic
│   ├── middleware/          # Auth and protection middleware
│   ├── models/              # Mongoose schemas
│   ├── routes/              # API definitions
│   ├── sockets/             # Socket.io event handling
│   ├── utils/               # Helper functions
│   ├── server.js            # Entry point
│   ├── package.json
│   └── .env
├── client/                  # Frontend React app
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── context/         # Auth, Socket, Theme state
│   │   ├── hooks/           # Custom React hooks
│   │   ├── pages/           # Main views (Login, Home, etc.)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── package.json
│   └── .env
├── stitch/                  # UI design references and screenshots
└── README.md (you are here)
```

## Database Models

- **User**: Stores user details (username, email, password hashes), avatar links, and timestamps.
- **Message**: Stores individual message content, sender ID, receiver ID, attachments, and timestamps.
- **Conversation**: Tracks ongoing chats between participants and keeps a reference to the latest messages.

## Key Features Explained

### Real-Time Magic with Socket.io
The system uses persistent WebSocket connections for instant updates:
- **Connection**: Clients authenticate and connect on login.
- **Online Registry**: Server maps `userId` to `socketId` to track who is online.
- **Message Delivery**: When a message is sent, Socket.io instantly pushes it to the recipient's active socket.
- **Typing Indicators**: Emits events to show when someone is currently drafting a message.

### Seamless Authentication
Because security matters:
- Passwords are encrypted with `bcrypt` before hitting the database.
- Sessions are managed via secure JWTs.
- Supports frictionless OAuth logins dropping you straight into the chat.

## Screenshots

| Login | Dashboard |
|---|---|
| ![Login](./stitch/chat_app_login_screen_1/screen.png) | ![Dashboard](./stitch/warm_quirky_dashboard_dark/screen.png) |

## Development

**Running Both Servers Concurrently**
You currently need two terminals to run the dev servers:
```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

## Troubleshooting

### "Authentication failed" or MongoDB errors on start
- Ensure your `MONGODB_URI` in `.env` is correct.
- If using MongoDB Atlas, make sure your current IP address is whitelisted in the Atlas Network Access panel.

### Messages aren't appearing in real-time
- Check the terminal where `server` is running to ensure `socket.io` connected successfully.
- Verify that `VITE_SOCKET_URL` in `client/.env` matches the exact IP/port where the backend is running.
- **Local Network Testing**: If testing across devices on your local Wi-Fi, ensure the explicit IP address defined in `server.js` (e.g., inside the `server.listen` console.log or hard bindings) matches your machine's current IPv4 address.

### "Module not found" Errors
```bash
# Backend
cd server
rm -rf node_modules package-lock.json
npm install

# Frontend
cd client
rm -rf node_modules package-lock.json
npm install
```
