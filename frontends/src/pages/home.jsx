import React, { useContext, useState } from 'react'
import withAuth from '../utils/withAuth'
import { useNavigate } from 'react-router-dom'
import styles from "../styles/home.module.css";
import { Button, TextField, Snackbar, Alert } from '@mui/material';
import RestoreIcon from '@mui/icons-material/Restore';
import VideocamIcon from '@mui/icons-material/Videocam';
import { AuthContext } from "../contents/AuthContext";

function HomeComponent() {
    const navigate = useNavigate();
    const [meetingCode, setMeetingCode] = useState("");
    const [error, setError] = useState("");
    const { addToUserHistory } = useContext(AuthContext);
    
    // New Meeting button
    const makeCode = () => {
       const pick = (n) =>
          Array.from({ length: n }, () => "abcdefghijkmnopqrstuvwxyz"[Math.floor(Math.random() * 25)]).join("");
       return `${pick(3)}-${pick(4)}-${pick(3)}`;
   };

   const handleNewMeeting = async () => {
        const code = makeCode();
        try { await addToUserHistory(code); } catch (e) { console.log(e); }
        navigate(`/${code}`);
   };

    const handleJoinVideoCall = async () => {
        const code = meetingCode.trim();
        if (!code) { setError("Enter a meeting code"); return; }
        try {
            await addToUserHistory(code);
        } catch (e) {
            console.log("history save failed", e);
        }
        navigate(`/${code}`);
    };

    return (
        <div className={styles.page}>
            <div className={styles.navBar}>
                <div className={styles.brand}>
                    <VideocamIcon />
                    <h2>Apna Video Call</h2>
                </div>
                <div className={styles.navRight}>
                    <Button startIcon={<RestoreIcon />} onClick={() => navigate("/history")}>History</Button>
                    <Button variant="outlined" color="error" onClick={() => {
                        localStorage.removeItem("token");
                        navigate("/auth");
                    }}>
                        Logout
                    </Button>
                </div>
            </div>

            <div className={styles.hero}>
                <div>
                    <h1>Quality video calls, simple and fast</h1>
                    <p>Enter a meeting code to start or join a call instantly.</p>
                    <Button variant="contained" size="large" startIcon={<VideocamIcon />}
                        onClick={handleNewMeeting} sx={{ mb: 2 }}>
                              New meeting
                    </Button>
                    <p style={{ margin: "0 0 12px" }}>or join with a code</p>
                    <div className={styles.joinRow}>
                        <TextField
                            fullWidth size="small" label="Meeting Code" value={meetingCode}
                            onChange={e => setMeetingCode(e.target.value)}
                            onKeyDown={e => { if (e.key === "Enter") handleJoinVideoCall(); }}
                        />
                        <Button onClick={handleJoinVideoCall} variant="contained">Join</Button>
                    </div>
                </div>
                <div className={styles.heroImg}>
                    <img src="/logo3.png" alt="" />
                </div>
            </div>

            <Snackbar open={!!error} autoHideDuration={2500} onClose={() => setError("")}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert severity="warning" variant="filled" onClose={() => setError("")}>{error}</Alert>
            </Snackbar>
        </div>
    );
}

export default withAuth(HomeComponent)