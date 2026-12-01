
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './index.css';
import './theme.css';
import 'bootstrap/dist/css/bootstrap.min.css';

import App from './App.jsx';
import UserProfile from './UserProfile.jsx';
import Email_phishing from './Email_phishing';
import Login from './Login.jsx';
import Signup from './Signup.jsx';
import Game from './Game.jsx';
import Challenge from './Challenge.jsx';

import { GameProvider } from './GameContext';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <GameProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Login />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/Signup" element={<Signup />} />
                    <Route path="/profile" element={<UserProfile />} />
                    <Route path="/App" element={<App />} />
                    <Route path="/email_phishing" element={<Email_phishing />} />
                    <Route path="/Game" element={<Game />} />
                    <Route path="/challenge/:id" element={<Challenge />} />
                </Routes>
            </BrowserRouter>
        </GameProvider>
    </StrictMode>
);
