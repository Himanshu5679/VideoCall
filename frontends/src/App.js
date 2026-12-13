
import './App.css';
import React, { useEffect } from 'react';
import {Route, BrowserRouter as Router, Routes, useNavigate, useLocation} from "react-router-dom"
import LandingPage  from './pages/landing';
import Authentication from './pages/authentication';
import { AuthProvider } from './contents/AuthContext';
import VideoMeetComponent from './pages/VideoMeet';
import HomeComponent from "./pages/home"
import History from './pages/history';

// Naya tab/session khulte hi /home, /history ya /auth par ho to pehle landing par bhejo
function EntryRedirect() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    let seen = false;
    try {
      seen = sessionStorage.getItem("entered") === "1";
      sessionStorage.setItem("entered", "1");
    } catch (e) {}
    if (!seen && ["/home", "/history", "/auth"].includes(location.pathname)) {
      navigate("/", { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
function App() {
  return (
    
    <div className='App'>
    <Router>
      <AuthProvider>
         <EntryRedirect />
      <Routes>

       <Route path='/' element={<LandingPage/>} />
      
      <Route path='/auth' element={< Authentication />} />

      <Route path='/home' element={<HomeComponent/>} />

      <Route path='/:url'element={<VideoMeetComponent/>}/>
      <Route path="/history" element={<History/>}/>
      
       </Routes>
       </AuthProvider>
    </Router>
    </div>
    
  );
}

export default App;
