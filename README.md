# 📹 VideoCall Application

A real-time **Video Calling Web Application** built with the MERN stack and WebRTC. Supports one-on-one calls, group video calls, text chat, and screen sharing — all in the browser with no plugins required.

---

## 🚀 Features

- 🎥 **One-on-One Video Call** — Private peer-to-peer video calls
- 👥 **Group Video Call** — Multi-participant video conferencing
- 💬 **Real-Time Text Chat** — In-call messaging via Socket.io
- 🖥️ **Screen Sharing** — Share your screen during an active call
- 🔗 **Room-Based Architecture** — Join or create rooms instantly
- ⚡ **Low Latency** — Powered by WebRTC for direct peer connections

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Backend | Node.js, Express.js |
| Real-Time Communication | WebRTC |
| Signaling | Socket.io |
| Database | MongoDB |

---

## 🏗️ Architecture

```
Client A (React + WebRTC)
        ↕  Signaling (Socket.io)
    Node.js / Express Server
        ↕  Signaling (Socket.io)
Client B (React + WebRTC)
        ↕
  Direct P2P Media Stream (WebRTC)
```

- **Socket.io** handles signaling (offer/answer/ICE candidates)
- **WebRTC** establishes direct peer-to-peer media streams
- **MongoDB** stores user and room session data

---

## 📁 Project Structure

```
VideoCall/
│
├── client/                   # React frontend
│   ├── src/
│   │   ├── components/       # UI components (VideoGrid, ChatBox, Controls)
│   │   ├── pages/            # Room, Home pages
│   │   ├── context/          # Socket & Peer context
│   │   └── App.js
│   └── package.json
│
├── server/                   # Node.js backend
│   ├── models/               # MongoDB models
│   ├── routes/               # Express routes
│   ├── socket.js             # Socket.io signaling logic
│   └── index.js              # Entry point
│
├── .env
├── package.json
└── README.md
```

> Adjust folder names to match your actual project structure.

---

## ⚙️ Installation & Setup

### Prerequisites
- Node.js v16+
- MongoDB (local or Atlas)

### 1. Clone the repository
```bash
git clone https://github.com/singh5679/VideoCall.git
cd VideoCall
```

### 2. Install dependencies
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Configure environment variables
Create a `.env` file in the `server/` directory:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
```

### 4. Run the application
```bash
# Start the backend server
cd server
npm start

# In a new terminal, start the frontend
cd client
npm start
```

Open your browser at **http://localhost:3000**

---

## 🎯 Usage

1. Open the app in your browser
2. Create a new room or enter an existing Room ID
3. Share the Room ID with others to join
4. Enable camera and microphone when prompted
5. Use the toolbar to toggle video, audio, screen share, or chat

---

## 📸 Screenshots

> *(Add screenshots of your app here)*
<img width="1906" height="811" alt="Screenshot 2025-06-06 093638" src="https://github.com/user-attachments/assets/796cb211-70de-4776-9af6-9033af258ddc" />

---

## 🔮 Future Enhancements

- [ ] User authentication (JWT)
- [ ] Call recording
- [ ] Virtual backgrounds
- [ ] Raise hand and reactions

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

[![GitHub]](https://github.com/singh5679)
[![LinkedIn]](https://www.linkedin.com/in/himanshu-singh-3b6662283/)

---

> ⭐ If you found this project useful, give it a star!
