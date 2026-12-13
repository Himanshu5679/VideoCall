import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../contents/AuthContext";
import styles from "../styles/auth.module.css";
import {
    Alert, Button, CircularProgress, IconButton, InputAdornment,
    Snackbar, Tab, Tabs, TextField,
} from "@mui/material";
import VideocamIcon from "@mui/icons-material/Videocam";
import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";

export default function Authentication() {
    const { handleRegister, handleLogin } = useContext(AuthContext);
    const navigate = useNavigate();

    const [mode, setMode] = useState(0); // 0 = login, 1 = register
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPass, setShowPass] = useState(false);
    const [loading, setLoading] = useState(false);
    const [snack, setSnack] = useState({ open: false, msg: "", severity: "error" });

    const notify = (msg, severity = "error") => setSnack({ open: true, msg, severity });

    const validate = () => {
        if (mode === 1 && !name.trim()) return "Enter your full name";
        if (!username.trim()) return "Enter a username";
        if (password.length < 4) return "Password must be at least 4 characters";
        return "";
    };

    const submit = async (e) => {
        e.preventDefault();
        const problem = validate();
        if (problem) return notify(problem, "warning");

        setLoading(true);
        try {
            if (mode === 0) {
                await handleLogin(username.trim(), password); // success par /home par chala jata hai
            } else {
                const msg = await handleRegister(name.trim(), username.trim(), password);
                if (!msg) {
                    notify("Username already exists", "warning");
                } else {
                    notify(msg, "success");
                    setMode(0);
                    setName("");
                    setPassword("");
                }
            }
        } catch (err) {
            notify(err?.response?.data?.message || "Something went wrong. Try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                <div className={styles.brand} onClick={() => navigate("/")}>
                    <VideocamIcon />
                    <span>Apna Video Call</span>
                </div>

                <h2 className={styles.title}>{mode === 0 ? "Welcome back" : "Create your account"}</h2>
                <p className={styles.sub}>
                    {mode === 0 ? "Login to start or join a meeting" : "Sign up in a few seconds"}
                </p>

                <Tabs value={mode} onChange={(_, v) => setMode(v)} variant="fullWidth" className={styles.tabs}>
                    <Tab label="Login" />
                    <Tab label="Sign Up" />
                </Tabs>

                <form onSubmit={submit} className={styles.form}>
                    {mode === 1 && (
                        <TextField label="Full name" size="small" fullWidth value={name}
                            onChange={(e) => setName(e.target.value)} autoFocus />
                    )}
                    <TextField label="Username" size="small" fullWidth value={username}
                        onChange={(e) => setUsername(e.target.value)} autoFocus={mode === 0} />
                    <TextField
                        label="Password" size="small" fullWidth value={password}
                        type={showPass ? "text" : "password"}
                        onChange={(e) => setPassword(e.target.value)}
                        InputProps={{
                            endAdornment: (
                                <InputAdornment position="end">
                                    <IconButton size="small" onClick={() => setShowPass((s) => !s)} edge="end">
                                        {showPass ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                    </IconButton>
                                </InputAdornment>
                            ),
                        }}
                    />
                    <Button type="submit" variant="contained" size="large" fullWidth disabled={loading}>
                        {loading ? <CircularProgress size={24} color="inherit" /> : mode === 0 ? "Login" : "Create account"}
                    </Button>
                </form>

                <p className={styles.switch}>
                    {mode === 0 ? "New here? " : "Already have an account? "}
                    <span onClick={() => setMode(mode === 0 ? 1 : 0)}>
                        {mode === 0 ? "Sign up" : "Login"}
                    </span>
                </p>
            </div>

            <Snackbar open={snack.open} autoHideDuration={3500}
                onClose={() => setSnack((s) => ({ ...s, open: false }))}
                anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
                <Alert severity={snack.severity} variant="filled"
                    onClose={() => setSnack((s) => ({ ...s, open: false }))}>
                    {snack.msg}
                </Alert>
            </Snackbar>
        </div>
    );
}