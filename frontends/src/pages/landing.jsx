import React from 'react'
import { useNavigate } from 'react-router-dom'
import styles from "../styles/landing.module.css";
import VideocamIcon from '@mui/icons-material/Videocam';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutline';
import ScreenShareOutlinedIcon from '@mui/icons-material/ScreenShareOutlined';
import HistoryIcon from '@mui/icons-material/History';

export default function LandingPage() {
  const router = useNavigate();
  const loggedIn = !!localStorage.getItem("token");

  return (
    <div className={styles.page}>
      <nav className={styles.nav}>
        <div className={styles.logo} onClick={() => router("/")}>
          <VideocamIcon />
          <span>Video Call</span>
        </div>
        <div className={styles.links}>
          <span onClick={() => router("/agdhh")}>Join as Guest</span>
          {loggedIn ? (
            <button className={styles.navBtn} onClick={() => router("/home")}>Go to Home</button>
          ) : (
            <>
              <span onClick={() => router("/auth")}>Register</span>
              <button className={styles.navBtn} onClick={() => router("/auth")}>Login</button>
            </>
          )}
        </div>
      </nav>

      <main className={styles.main}>
        <div className={styles.text}>
          <h1>
            <span>Connect</span> with your loved ones
          </h1>
          <p>Cover a distance by Himanshu. Free, fast video calls with chat and screen sharing.</p>

          <div className={styles.cta}>
            <button className={styles.primary} onClick={() => router(loggedIn ? "/home" : "/auth")}>
              {loggedIn ? "Go to Home" : "Get started"}
            </button>
            <button className={styles.secondary} onClick={() => router("/agdhh")}>
              Join as Guest
            </button>
          </div>

          <div className={styles.features}>
            <div><VideocamIcon fontSize="small" /> HD video</div>
            <div><ChatBubbleOutlineIcon fontSize="small" /> Live chat</div>
            <div><ScreenShareOutlinedIcon fontSize="small" /> Screen share</div>
            <div><HistoryIcon fontSize="small" /> Meeting history</div>
          </div>
        </div>

        <div className={styles.imageWrap}>
          <div className={styles.glow} />
          <img src="/mobile.png" alt="Video call preview" />
        </div>
      </main>
    </div>
  )
}