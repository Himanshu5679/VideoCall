import React, { useEffect, useRef, useState } from "react";
import styles from "../styles/videoComponent.module.css";
import MicOffIcon from "@mui/icons-material/MicOff";

export default function RemoteTile({ stream, name = "Guest", video = true, audio = true, hand = false }) {
    const videoEl = useRef(null);
    const [speaking, setSpeaking] = useState(false);

    useEffect(() => {
        if (videoEl.current && stream) videoEl.current.srcObject = stream;
    }, [stream]);

    // active speaker detection
    useEffect(() => {
        if (!stream || stream.getAudioTracks().length === 0) return;
        let ctx, timer;
        try {
            ctx = new (window.AudioContext || window.webkitAudioContext)();
            const src = ctx.createMediaStreamSource(stream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 512;
            src.connect(analyser);
            const data = new Uint8Array(analyser.frequencyBinCount);
            timer = setInterval(() => {
                analyser.getByteFrequencyData(data);
                const avg = data.reduce((a, b) => a + b, 0) / data.length;
                setSpeaking(avg > 18);
            }, 200);
        } catch (e) { console.log(e); }
        return () => {
            clearInterval(timer);
            if (ctx) ctx.close().catch(() => {});
        };
    }, [stream]);

    return (
        <div className={`${styles.tile} ${speaking && audio ? styles.speaking : ""}`}>
            <video ref={videoEl} autoPlay playsInline style={{ visibility: video ? "visible" : "hidden" }} />
            {!video && (
                <div className={styles.avatar}>
                    <span>{name.charAt(0).toUpperCase()}</span>
                </div>
            )}
            <div className={styles.nameTag}>
                {!audio && <MicOffIcon fontSize="inherit" />}
                <span>{name}</span>
            </div>
            {hand && <div className={styles.handBadge}>✋</div>}
        </div>
    );
}