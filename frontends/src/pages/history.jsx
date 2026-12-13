import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contents/AuthContext";
import {
    Alert, Box, Button, Card, CardActions, CardContent, Chip,
    CircularProgress, Container, IconButton, Snackbar, Typography,
} from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import VideocamIcon from "@mui/icons-material/Videocam";
import HistoryIcon from "@mui/icons-material/History";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";

const formatDate = (value) => {
    const d = new Date(value);
    if (isNaN(d)) return "-";
    return d.toLocaleString("en-IN", {
        day: "2-digit", month: "short", year: "numeric",
        hour: "2-digit", minute: "2-digit",
    });
};

export default function History() {
    const { getHistoryUser } = useContext(AuthContext);
    const routeTo = useNavigate();

    const [meetings, setMeetings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [snack, setSnack] = useState({ open: false, msg: "", severity: "error" });

    const notify = (msg, severity = "error") => setSnack({ open: true, msg, severity });

    useEffect(() => {
        (async () => {
            try {
                const data = await getHistoryUser();
                setMeetings(Array.isArray(data) ? data : []);
            } catch (err) {
                notify(err?.response?.data?.message || "Failed to fetch history!");
            } finally {
                setLoading(false);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const copyCode = async (code) => {
        try {
            await navigator.clipboard.writeText(code);
            notify("Meeting code copied", "success");
        } catch {
            notify("Copy failed");
        }
    };

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6fb" }}>
            <Box
                sx={{
                    display: "flex", alignItems: "center", gap: 1.5, px: 3, py: 2,
                    bgcolor: "#fff", borderBottom: "1px solid #e5e8f0",
                }}
            >
                <IconButton onClick={() => routeTo("/home")} aria-label="Home">
                    <HomeIcon />
                </IconButton>
                <HistoryIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>Meeting History</Typography>
                {!loading && <Chip size="small" label={`${meetings.length} meetings`} sx={{ ml: "auto" }} />}
            </Box>

            <Container maxWidth="md" sx={{ py: 4 }}>
                {loading ? (
                    <Box sx={{ display: "flex", justifyContent: "center", mt: 8 }}>
                        <CircularProgress />
                    </Box>
                ) : meetings.length === 0 ? (
                    <Box sx={{ textAlign: "center", mt: 8, color: "text.secondary" }}>
                        <VideocamIcon sx={{ fontSize: 64, opacity: 0.4 }} />
                        <Typography variant="h6" sx={{ mt: 1 }}>No meetings yet</Typography>
                        <Typography variant="body2" sx={{ mb: 3 }}>
                            Join a meeting and it will show up here.
                        </Typography>
                        <Button variant="contained" onClick={() => routeTo("/home")}>Go to Home</Button>
                    </Box>
                ) : (
                    <Box
                        sx={{
                            display: "grid", gap: 2,
                            gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                        }}
                    >
                        {meetings.map((m) => (
                            <Card
                                key={m._id}
                                variant="outlined"
                                sx={{ borderRadius: 3, transition: "box-shadow .2s", "&:hover": { boxShadow: 4 } }}
                            >
                                <CardContent>
                                    <Typography variant="caption" color="text.secondary">Meeting code</Typography>
                                    <Typography variant="h6" fontWeight={700} sx={{ wordBreak: "break-all" }}>
                                        {m.meetingCode}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                        {formatDate(m.date)}
                                    </Typography>
                                </CardContent>
                                <CardActions sx={{ px: 2, pb: 2 }}>
                                    <Button
                                        size="small" variant="contained" startIcon={<VideocamIcon />}
                                        onClick={() => routeTo(`/${m.meetingCode}`)}
                                    >
                                        Rejoin
                                    </Button>
                                    <Button
                                        size="small" startIcon={<ContentCopyIcon />}
                                        onClick={() => copyCode(m.meetingCode)}
                                    >
                                        Copy
                                    </Button>
                                </CardActions>
                            </Card>
                        ))}
                    </Box>
                )}
            </Container>

            <Snackbar
                open={snack.open}
                autoHideDuration={3000}
                onClose={() => setSnack((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
            >
                <Alert severity={snack.severity} variant="filled" sx={{ width: "100%" }}
                    onClose={() => setSnack((s) => ({ ...s, open: false }))}>
                    {snack.msg}
                </Alert>
            </Snackbar>
        </Box>
    );
}