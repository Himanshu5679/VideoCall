# 📹 VideoCall Application

A real-time **Video Calling Web Application** built with the MERN stack and WebRTC. Supports group video calls, in-call chat, screen sharing, reactions, meeting history and user login, all in the browser with no plugins. Works on desktop and mobile.

---

## 🚀 Features

- 🎥 **Video Calls** with one or more participants using WebRTC
- 🔐 **User Authentication**: register and login with hashed passwords (bcrypt) and token-based sessions
- 🕘 **Meeting History**: every meeting you start or join is saved, with Rejoin and Copy code
- ➕ **New Meeting**: generate a random meeting code in one click
- 💬 **Real-Time Chat** via Socket.io, with unread badge and auto-scroll
- 👥 **Participants Panel** with names, mic/camera status and raised hands
- ✋ **Raise Hand** and 😂 **Emoji Reactions** that float across everyone's screen
- 🎙️ **Active Speaker Highlight** and avatar tiles when a camera is off
- 🖥️ **Screen Sharing** (desktop browsers)
- 🔗 **Invite Link Copy**, meeting timer and leave confirmation
- 📱 **Mobile Friendly**: responsive layout, front/back camera flip, screen stays awake during calls
- 🌐 **STUN/TURN support** for calls across different networks

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Material UI, React Router, Axios |
| Backend | Node.js, Express.js |
| Real-Time Communication | WebRTC |
| Signaling and Chat | Socket.io |
| Database | MongoDB (Mongoose) |
| Auth | bcrypt, token stored per user |

---

## 🏗️ Architecture

```
Client A (React + WebRTC)
        ↕  Signaling (Socket.io)
    Node.js / Express Server  ←→  MongoDB (users, meeting history)
        ↕  Signaling (Socket.io)
Client B (React + WebRTC)
        ↕
  Direct P2P Media Stream (WebRTC, STUN/TURN)
```

- **Socket.io** carries signaling (offer, answer, ICE candidates), chat, participant state, hand raise and reactions
- **WebRTC** establishes direct peer-to-peer audio/video streams
- **MongoDB** stores users and meeting history

---

## 📁 Project Structure

```
VideoCall/
│
├── Backends/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── socketManager.js     # Socket.io signaling, chat, participants
│   │   │   └── user.controller.js   # register, login, history
│   │   ├── models/
│   │   │   ├── user.model.js
│   │   │   └── meeting.model.js
│   │   ├── routes/
│   │   │   └── users.routes.js
│   │   └── app.js                   # Entry point
│   └── package.json
│
├── frontends/
│   ├── public/
│   ├── src/
│   │   ├── contents/AuthContext.jsx # Auth + history API calls
│   │   ├── pages/
│   │   │   ├── landing.jsx
│   │   │   ├── authentication.jsx   # Login / Register
│   │   │   ├── home.jsx             # New meeting / Join
│   │   │   ├── history.jsx
│   │   │   ├── VideoMeet.jsx        # Lobby and call screen
│   │   │   └── RemoteTile.jsx       # Remote participant tile
│   │   ├── styles/                  # CSS modules
│   │   ├── utils/withAuth.jsx       # Route protection
│   │   ├── environment.js
│   │   └── App.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)

### 1. Clone the repository
```bash
git clone https://github.com/Himanshu5679/VideoCall.git
cd VideoCall
```

### 2. Install dependencies
```bash
# Backend
cd Backends
npm install

# Frontend
cd ../frontends
npm install
```

### 3. Configure environment variables

`Backends/.env`
```env
PORT=8000
MONGO_URI=your_mongodb_connection_string
```
> Use the variable names your `app.js` reads.

`frontends/.env` (all optional for local development)
```env
# Only needed when the backend is deployed elsewhere
REACT_APP_SERVER_URL=https://your-backend.example.com

# Only needed for calls across different networks (get free credentials at metered.ca)
REACT_APP_TURN_HOST=
REACT_APP_TURN_USER=
REACT_APP_TURN_PASS=
```

`frontends/package.json` already proxies API and socket requests to `http://localhost:8000` in development.

### 4. Run the application
```bash
# Terminal 1: backend
cd Backends
npm run dev

# Terminal 2: frontend
cd frontends
npm start
```

Open **http://localhost:3000**

### Test on a phone
Browsers allow camera and mic only on HTTPS (or localhost). Expose the frontend over HTTPS, for example:
```bash
npx cloudflared tunnel --url http://localhost:3000
```
Then open the generated `https://...` link on your phone.

---

## 🎯 Usage

1. Open the app and **Register**, then **Login**
2. Click **New meeting**, or enter a meeting code and **Join**
3. Enter your name in the lobby and allow camera and microphone
4. Share the invite link using **Copy link**
5. Use the toolbar for camera, mic, screen share, raise hand, reactions, participants and chat
6. Open **History** from Home to rejoin earlier meetings

---

## 🔌 API Endpoints

Base path: `/api/v1/users`

| Method | Endpoint | Description |
|---|---|---|
| POST | `/register` | Create a new account |
| POST | `/login` | Login and receive a token |
| POST | `/add_to_acitivity` | Save a meeting code to history |
| GET | `/get_all_acitivity?token=...` | Get the user's meeting history |

---

## 📸 Screenshots

<img width="1906" height="811" alt="Screenshot 2025-06-06 093638" src="https://github.com/user-attachments/assets/796cb211-70de-4776-9af6-9033af258ddc" />

---

## 🔮 Future Enhancements

- [ ] JWT-based authentication with expiry
- [ ] Call recording
- [ ] Virtual backgrounds
- [ ] Pin / spotlight a participant
- [ ] Device selector and join/leave sounds

---

## 🤝 Contributing

Contributions are welcome! Fork the repo, create a feature branch, and submit a pull request.

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Himanshu Singh**
B.Tech 2026 | Full-Stack & AI/ML Developer
📍 Lucknow, India

[![GitHub](https://img.shields.io/badge/GitHub-singh5679-181717?logo=github)](https://github.com/singh5679)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Himanshu%20Singh-0A66C2?logo=linkedin)](https://www.linkedin.com/in/himanshu-singh-3b6662283/)

---

> ⭐ If you found this project useful, give it a star!
