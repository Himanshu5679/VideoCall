import React, { useEffect, useRef, useState } from "react";
import styles from "../styles/videoComponent.module.css";
import io from "socket.io-client";
import {
  Badge,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
} from "@mui/material";
import VideocamIcon from "@mui/icons-material/Videocam";
import VideocamOffIcon from "@mui/icons-material/VideocamOff";
import CallEndIcon from "@mui/icons-material/CallEnd";
import MicIcon from "@mui/icons-material/Mic";
import MicOffIcon from "@mui/icons-material/MicOff";
import ScreenShareIcon from "@mui/icons-material/ScreenShare";
import StopScreenShareIcon from "@mui/icons-material/StopScreenShare";
import ChatIcon from "@mui/icons-material/Chat";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import PanToolIcon from "@mui/icons-material/PanTool";
import EmojiEmotionsIcon from "@mui/icons-material/EmojiEmotions";
import PeopleIcon from "@mui/icons-material/People";
import RemoteTile from "./RemoteTile";

const server_url = "http://localhost:8000";

var connections = {};
const peerConfigConnections = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    // TURN: metered.ca se asli credentials milne par yahan add karo
    // { urls: "turn:HOST:80", username: "USER", credential: "PASS" },
  ],
};

const EMOJIS = ["👍", "👏", "❤️", "😂", "🎉", "😮"];

export default function VideoMeetComponent() {
  var socketRef = useRef();
  let socketIdRef = useRef();
  let localVideoref = useRef();
  const videoRef = useRef([]);
  const chatEndRef = useRef(null);

  let [videoAvailable, setVideoAvailable] = useState(true);
  let [audioAvailable, setAudioAvailable] = useState(true);
  let [video, setVideo] = useState([]);
  let [audio, setAudio] = useState();
  let [screen, setScreen] = useState();
  let [showModal, setModal] = useState(false);
  let [screenAvailable, setScreenAvailable] = useState();
  let [messages, setMessages] = useState([]);
  let [message, setMessage] = useState("");
  let [newMessages, setNewMessages] = useState(0);
  let [askForUsername, setAskForUsername] = useState(true);
  let [username, setUsername] = useState("");
  let [videos, setVideos] = useState([]);

  const [participants, setParticipants] = useState({});
  const [handRaised, setHandRaised] = useState(false);
  const [panel, setPanel] = useState("chat"); // "chat" | "people"
  const [showEmoji, setShowEmoji] = useState(false);
  const [reactions, setReactions] = useState([]);

  const [seconds, setSeconds] = useState(0);
  const [copied, setCopied] = useState(false);
  const [showLeave, setShowLeave] = useState(false);
  const meetingCode = window.location.pathname.slice(1);

  // ---------- timer ----------
  useEffect(() => {
    if (askForUsername) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [askForUsername]);

  const fmtTime = (s) => {
    const p = (n) => String(n).padStart(2, "0");
    const h = Math.floor(s / 3600),
      m = Math.floor((s % 3600) / 60),
      sec = s % 60;
    return h ? `${h}:${p(m)}:${p(sec)}` : `${p(m)}:${p(sec)}`;
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.log(e);
    }
  };

  // ---------- media ----------
  useEffect(() => {
    getPermissions();
  }, []);

  let getDislayMedia = () => {
    if (screen) {
      if (navigator.mediaDevices.getDisplayMedia) {
        navigator.mediaDevices
          .getDisplayMedia({ video: true, audio: true })
          .then(getDislayMediaSuccess)
          .then((stream) => {})
          .catch((e) => console.log(e));
      }
    }
  };

  const getPermissions = async () => {
    try {
      const videoPermission = await navigator.mediaDevices.getUserMedia({
        video: true,
      });
      if (videoPermission) {
        setVideoAvailable(true);
      } else {
        setVideoAvailable(false);
      }

      const audioPermission = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });
      if (audioPermission) {
        setAudioAvailable(true);
      } else {
        setAudioAvailable(false);
      }

      if (navigator.mediaDevices.getDisplayMedia) {
        setScreenAvailable(true);
      } else {
        setScreenAvailable(false);
      }

      if (videoAvailable || audioAvailable) {
        const userMediaStream = await navigator.mediaDevices.getUserMedia({
          video: videoAvailable,
          audio: audioAvailable,
        });
        if (userMediaStream) {
          window.localStream = userMediaStream;
          if (localVideoref.current) {
            localVideoref.current.srcObject = userMediaStream;
          }
        }
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    if (video !== undefined && audio !== undefined) {
      getUserMedia();
    }
  }, [video, audio]);

  let silence = () => {
    let ctx = new AudioContext();
    let oscillator = ctx.createOscillator();
    let dst = oscillator.connect(ctx.createMediaStreamDestination());
    oscillator.start();
    ctx.resume();
    return Object.assign(dst.stream.getAudioTracks()[0], { enabled: false });
  };

  let black = ({ width = 640, height = 480 } = {}) => {
    let canvas = Object.assign(document.createElement("canvas"), {
      width,
      height,
    });
    canvas.getContext("2d").fillRect(0, 0, width, height);
    let stream = canvas.captureStream();
    return Object.assign(stream.getVideoTracks()[0], { enabled: false });
  };

  let getUserMediaSuccess = (stream) => {
    try {
      window.localStream.getTracks().forEach((track) => track.stop());
    } catch (e) {
      console.log(e);
    }

    window.localStream = stream;
    localVideoref.current.srcObject = stream;

    for (let id in connections) {
      if (id === socketIdRef.current) continue;

      connections[id].addStream(window.localStream);

      connections[id].createOffer().then((description) => {
        connections[id]
          .setLocalDescription(description)
          .then(() => {
            socketRef.current.emit(
              "signal",
              id,
              JSON.stringify({ sdp: connections[id].localDescription }),
            );
          })
          .catch((e) => console.log(e));
      });
    }

    stream.getTracks().forEach(
      (track) =>
        (track.onended = () => {
          setVideo(false);
          setAudio(false);

          try {
            let tracks = localVideoref.current.srcObject.getTracks();
            tracks.forEach((track) => track.stop());
          } catch (e) {
            console.log(e);
          }

          let blackSilence = (...args) =>
            new MediaStream([black(...args), silence()]);
          window.localStream = blackSilence();
          localVideoref.current.srcObject = window.localStream;

          for (let id in connections) {
            connections[id].addStream(window.localStream);

            connections[id].createOffer().then((description) => {
              connections[id]
                .setLocalDescription(description)
                .then(() => {
                  socketRef.current.emit(
                    "signal",
                    id,
                    JSON.stringify({ sdp: connections[id].localDescription }),
                  );
                })
                .catch((e) => console.log(e));
            });
          }
        }),
    );
  };

  let getUserMedia = () => {
    if ((video && videoAvailable) || (audio && audioAvailable)) {
      navigator.mediaDevices
        .getUserMedia({ video: video, audio: audio })
        .then(getUserMediaSuccess)
        .then((stream) => {})
        .catch((e) => console.log(e));
    } else {
      try {
        let tracks = localVideoref.current.srcObject.getTracks();
        tracks.forEach((track) => track.stop());
      } catch (e) {}
    }
  };

  let getDislayMediaSuccess = (stream) => {
    try {
      window.localStream.getTracks().forEach((track) => track.stop());
    } catch (e) {
      console.log(e);
    }

    window.localStream = stream;
    localVideoref.current.srcObject = stream;

    for (let id in connections) {
      if (id === socketIdRef.current) continue;

      connections[id].addStream(window.localStream);

      connections[id].createOffer().then((description) => {
        connections[id]
          .setLocalDescription(description)
          .then(() => {
            socketRef.current.emit(
              "signal",
              id,
              JSON.stringify({ sdp: connections[id].localDescription }),
            );
          })
          .catch((e) => console.log(e));
      });
    }

    stream.getTracks().forEach(
      (track) =>
        (track.onended = () => {
          setScreen(false);

          try {
            let tracks = localVideoref.current.srcObject.getTracks();
            tracks.forEach((track) => track.stop());
          } catch (e) {
            console.log(e);
          }

          let blackSilence = (...args) =>
            new MediaStream([black(...args), silence()]);
          window.localStream = blackSilence();
          localVideoref.current.srcObject = window.localStream;

          getUserMedia();
        }),
    );
  };

  // ---------- signalling ----------
  let gotMessageFromServer = (fromId, message) => {
    var signal = JSON.parse(message);

    if (fromId !== socketIdRef.current) {
      if (signal.sdp) {
        connections[fromId]
          .setRemoteDescription(new RTCSessionDescription(signal.sdp))
          .then(() => {
            if (signal.sdp.type === "offer") {
              connections[fromId]
                .createAnswer()
                .then((description) => {
                  connections[fromId]
                    .setLocalDescription(description)
                    .then(() => {
                      socketRef.current.emit(
                        "signal",
                        fromId,
                        JSON.stringify({
                          sdp: connections[fromId].localDescription,
                        }),
                      );
                    })
                    .catch((e) => console.log(e));
                })
                .catch((e) => console.log(e));
            }
          })
          .catch((e) => console.log(e));
      }

      if (signal.ice) {
        connections[fromId]
          .addIceCandidate(new RTCIceCandidate(signal.ice))
          .catch((e) => console.log(e));
      }
    }
  };

  let connectToSocketServer = () => {
    socketRef.current = io.connect(server_url, { secure: false });

    socketRef.current.on("signal", gotMessageFromServer);

    socketRef.current.on("connect", () => {
      socketRef.current.emit("join-call", window.location.href, username);
      socketIdRef.current = socketRef.current.id;

      socketRef.current.on("chat-message", addMessage);

      socketRef.current.on("participants", (list) => {
        setParticipants(Object.fromEntries(list.map((p) => [p.id, p])));
      });

      socketRef.current.on("reaction", (id, name, emoji) => {
        const key = Date.now() + Math.random();
        setReactions((r) => [
          ...r,
          {
            key,
            emoji,
            name: id === socketIdRef.current ? "You" : name,
            left: 10 + Math.random() * 60,
          },
        ]);
        setTimeout(
          () => setReactions((r) => r.filter((x) => x.key !== key)),
          3000,
        );
      });

      socketRef.current.on("user-left", (id) => {
        if (connections[id]) {
          connections[id].close();
          delete connections[id];
        }
        setVideos((videos) => videos.filter((video) => video.socketId !== id));
      });

      socketRef.current.on("user-joined", (id, clients) => {
        clients.forEach((socketListId) => {
          if (connections[socketListId]) return; // purane connections dobara na banao

          connections[socketListId] = new RTCPeerConnection(
            peerConfigConnections,
          );

          connections[socketListId].onicecandidate = function (event) {
            if (event.candidate != null) {
              socketRef.current.emit(
                "signal",
                socketListId,
                JSON.stringify({ ice: event.candidate }),
              );
            }
          };

          connections[socketListId].onaddstream = (event) => {
            let videoExists = videoRef.current.find(
              (video) => video.socketId === socketListId,
            );

            if (videoExists) {
              setVideos((videos) => {
                const updatedVideos = videos.map((video) =>
                  video.socketId === socketListId
                    ? { ...video, stream: event.stream }
                    : video,
                );
                videoRef.current = updatedVideos;
                return updatedVideos;
              });
            } else {
              let newVideo = {
                socketId: socketListId,
                stream: event.stream,
                autoplay: true,
                playsinline: true,
              };

              setVideos((videos) => {
                const updatedVideos = [...videos, newVideo];
                videoRef.current = updatedVideos;
                return updatedVideos;
              });
            }
          };

          if (window.localStream !== undefined && window.localStream !== null) {
            connections[socketListId].addStream(window.localStream);
          } else {
            let blackSilence = (...args) =>
              new MediaStream([black(...args), silence()]);
            window.localStream = blackSilence();
            connections[socketListId].addStream(window.localStream);
          }
        });

        if (id === socketIdRef.current) {
          for (let id2 in connections) {
            if (id2 === socketIdRef.current) continue;

            try {
              connections[id2].addStream(window.localStream);
            } catch (e) {}

            connections[id2].createOffer().then((description) => {
              connections[id2]
                .setLocalDescription(description)
                .then(() => {
                  socketRef.current.emit(
                    "signal",
                    id2,
                    JSON.stringify({ sdp: connections[id2].localDescription }),
                  );
                })
                .catch((e) => console.log(e));
            });
          }
        }
      });
    });
  };

  let getMedia = () => {
    setVideo(videoAvailable);
    setAudio(audioAvailable);
    connectToSocketServer();
  };

  let connect = () => {
    setAskForUsername(false);
    getMedia();
  };

  // ---------- chat ----------
  const addMessage = (data, sender, socketIdSender) => {
    setMessages((prevMessages) => [
      ...prevMessages,
      { sender: sender, data: data },
    ]);
    if (socketIdSender !== socketIdRef.current) {
      setNewMessages((prevNewMessages) => prevNewMessages + 1);
    }
  };

  let sendMessage = () => {
    if (!message.trim()) return;
    socketRef.current.emit("chat-message", message, username);
    setMessage("");
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    if (showModal && panel === "chat") setNewMessages(0);
  }, [messages, showModal, panel]);

  // ---------- controls ----------
  let handleVideo = () => setVideo(!video);
  let handleAudio = () => setAudio(!audio);

  useEffect(() => {
    if (screen !== undefined) {
      getDislayMedia();
    }
  }, [screen]);

  let handleScreen = () => setScreen(!screen);

  let handleEndCall = () => {
    try {
      let tracks = localVideoref.current.srcObject.getTracks();
      tracks.forEach((track) => track.stop());
    } catch (e) {}
    window.location.href = "/home";
  };

  let closeChat = () => setModal(false);

  const openPanel = (name) => {
    if (showModal && panel === name) {
      setModal(false);
      return;
    }
    setPanel(name);
    setModal(true);
    if (name === "chat") setNewMessages(0);
  };

  const toggleHand = () => {
    const next = !handRaised;
    setHandRaised(next);
    socketRef.current?.emit("raise-hand", next);
  };

  const sendReaction = (emoji) => {
    socketRef.current?.emit("reaction", emoji);
    setShowEmoji(false);
  };

  // camera/mic state sab ko batao (avatar + mute icon ke liye)
  useEffect(() => {
    if (askForUsername || !socketRef.current) return;
    socketRef.current.emit("media-state", video === true, audio === true);
  }, [video, audio, askForUsername]);

  const peopleList = Object.values(participants);
  const count = videos.length;

  return (
    <div>
      {askForUsername === true ? (
        <div className={styles.lobby}>
          <div className={styles.lobbyCard}>
            <h2 className={styles.lobbyTitle}>Ready to join?</h2>
            <p className={styles.lobbySub}>
              Check your camera, then enter a name
            </p>
            <div className={styles.lobbyPreview}>
              <video ref={localVideoref} autoPlay muted playsInline></video>
            </div>
            <div className={styles.lobbyForm}>
              <TextField
                label="Your name"
                size="small"
                fullWidth
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && username.trim()) connect();
                }}
              />
              <Button
                variant="contained"
                disabled={!username.trim()}
                onClick={connect}
              >
                Join
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className={styles.meetVideoContainer}>
          {/* Leave confirmation */}
          <Dialog open={showLeave} onClose={() => setShowLeave(false)}>
            <DialogTitle>Leave this call?</DialogTitle>
            <DialogContent>
              You will be disconnected from the meeting.
            </DialogContent>
            <DialogActions>
              <Button onClick={() => setShowLeave(false)}>Stay</Button>
              <Button color="error" variant="contained" onClick={handleEndCall}>
                Leave
              </Button>
            </DialogActions>
          </Dialog>

          {/* Video area */}
          <div className={styles.stage}>
            <div className={styles.topBar}>
              <span className={styles.code}>{meetingCode}</span>
              <Button
                size="small"
                startIcon={<ContentCopyIcon />}
                onClick={copyLink}
                sx={{ color: "#fff", textTransform: "none" }}
              >
                {copied ? "Copied!" : "Copy link"}
              </Button>
              <span className={styles.timer}>{fmtTime(seconds)}</span>
            </div>

            <div
              className={styles.conferenceView}
              data-count={Math.min(count, 4)}
            >
              {count === 0 && (
                <div className={styles.waiting}>
                  Waiting for others to join…
                </div>
              )}
              {videos.map((v) => {
                const p = participants[v.socketId] || {};
                return (
                  <RemoteTile
                    key={v.socketId}
                    stream={v.stream}
                    name={p.name}
                    video={p.video !== false}
                    audio={p.audio !== false}
                    hand={!!p.hand}
                  />
                );
              })}
            </div>

            <video
              className={styles.meetUserVideo}
              ref={localVideoref}
              autoPlay
              muted
              playsInline
            ></video>
          </div>

          {/* Floating reactions */}
          <div className={styles.reactionLayer}>
            {reactions.map((r) => (
              <div
                key={r.key}
                className={styles.reaction}
                style={{ left: `${r.left}%` }}
              >
                <span>{r.emoji}</span>
                <small>{r.name}</small>
              </div>
            ))}
          </div>

          {/* Chat / People panel */}
          {showModal && (
            <aside className={styles.chatRoom}>
              <div className={styles.chatHeader}>
                <div className={styles.tabsRow}>
                  <button
                    className={`${styles.tabBtn} ${panel === "chat" ? styles.tabOn : ""}`}
                    onClick={() => {
                      setPanel("chat");
                      setNewMessages(0);
                    }}
                  >
                    Chat
                  </button>
                  <button
                    className={`${styles.tabBtn} ${panel === "people" ? styles.tabOn : ""}`}
                    onClick={() => setPanel("people")}
                  >
                    People ({peopleList.length})
                  </button>
                </div>
                <IconButton size="small" onClick={closeChat}>
                  <CloseIcon />
                </IconButton>
              </div>

              {panel === "chat" ? (
                <>
                  <div className={styles.chattingDisplay}>
                    {messages.length !== 0 ? (
                      messages.map((item, index) => {
                        const mine = item.sender === username;
                        return (
                          <div
                            key={index}
                            className={`${styles.msg} ${mine ? styles.mine : ""}`}
                          >
                            <span className={styles.msgSender}>
                              {mine ? "You" : item.sender}
                            </span>
                            <p>{item.data}</p>
                          </div>
                        );
                      })
                    ) : (
                      <p className={styles.noMsg}>No messages yet</p>
                    )}
                    <div ref={chatEndRef} />
                  </div>
                  <div className={styles.chattingArea}>
                    <TextField
                      size="small"
                      fullWidth
                      placeholder="Type a message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") sendMessage();
                      }}
                    />
                    <IconButton color="primary" onClick={sendMessage}>
                      <SendIcon />
                    </IconButton>
                  </div>
                </>
              ) : (
                <div className={styles.people}>
                  {peopleList.map((p) => (
                    <div key={p.id} className={styles.person}>
                      <div className={styles.pAvatar}>
                        {(p.name || "G").charAt(0).toUpperCase()}
                      </div>
                      <span className={styles.pName}>
                        {p.name}
                        {p.id === socketIdRef.current ? " (You)" : ""}
                      </span>
                      {p.hand && <span>✋</span>}
                      {p.audio === false && (
                        <MicOffIcon fontSize="small" color="error" />
                      )}
                      {p.video === false && (
                        <VideocamOffIcon fontSize="small" color="error" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </aside>
          )}

          {/* Controls */}
          <div className={styles.buttonContainers}>
            {showEmoji && (
              <div className={styles.emojiTray}>
                {EMOJIS.map((e) => (
                  <button key={e} onClick={() => sendReaction(e)}>
                    {e}
                  </button>
                ))}
              </div>
            )}

            <IconButton
              className={`${styles.ctrl} ${video !== true ? styles.off : ""}`}
              onClick={handleVideo}
            >
              {video === true ? <VideocamIcon /> : <VideocamOffIcon />}
            </IconButton>

            <IconButton
              className={`${styles.ctrl} ${audio !== true ? styles.off : ""}`}
              onClick={handleAudio}
            >
              {audio === true ? <MicIcon /> : <MicOffIcon />}
            </IconButton>

            {screenAvailable === true && (
              <IconButton
                className={`${styles.ctrl} ${screen === true ? styles.active : ""}`}
                onClick={handleScreen}
              >
                {screen === true ? <StopScreenShareIcon /> : <ScreenShareIcon />}
              </IconButton>
            )}

            <IconButton
              className={`${styles.ctrl} ${handRaised ? styles.active : ""}`}
              onClick={toggleHand}
            >
              <PanToolIcon />
            </IconButton>

            <IconButton
              className={`${styles.ctrl} ${showEmoji ? styles.active : ""}`}
              onClick={() => setShowEmoji((s) => !s)}
            >
              <EmojiEmotionsIcon />
            </IconButton>

            <Badge badgeContent={peopleList.length} max={99} color="secondary">
              <IconButton
                className={`${styles.ctrl} ${showModal && panel === "people" ? styles.active : ""}`}
                onClick={() => openPanel("people")}
              >
                <PeopleIcon />
              </IconButton>
            </Badge>

            <Badge badgeContent={newMessages} max={99} color="primary">
              <IconButton
                className={`${styles.ctrl} ${showModal && panel === "chat" ? styles.active : ""}`}
                onClick={() => openPanel("chat")}
              >
                <ChatIcon />
              </IconButton>
            </Badge>

            <IconButton
              className={`${styles.ctrl} ${styles.end}`}
              onClick={() => setShowLeave(true)}
            >
              <CallEndIcon />
            </IconButton>
          </div>
        </div>
      )}
    </div>
  );
}

