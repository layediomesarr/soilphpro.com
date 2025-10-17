import { useState, useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import axios from "axios";
import Login from "@/pages/Login";
import Dashboard from "@/pages/Dashboard";
import SoilAnalysis from "@/pages/SoilAnalysis";
import AmendmentLibrary from "@/pages/AmendmentLibrary";
import CorrectionHistory from "@/pages/CorrectionHistory";
import ThemeEditor from "@/pages/ThemeEditor";
import CropGuide from "@/pages/CropGuide";
import About from "@/pages/About";
import { Toaster } from "@/components/ui/sonner";

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

export const AuthContext = React.createContext();

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [theme, setTheme] = useState({
    primary_color: "#3B82F6",
    secondary_color: "#1E40AF",
    accent_color: "#60A5FA",
    template_name: "modern"
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
      fetchTheme();
    } else {
      setLoading(false);
    }
  }, [token]);

  const fetchUser = async () => {
    try {
      const response = await axios.get(`${API}/auth/me`);
      setUser(response.data);
    } catch (error) {
      console.error("Failed to fetch user", error);
      logout();
    } finally {
      setLoading(false);
    }
  };

  const fetchTheme = async () => {
    try {
      const response = await axios.get(`${API}/theme`);
      setTheme(response.data);
    } catch (error) {
      console.error("Failed to fetch theme", error);
    }
  };

  const login = (newToken, userData) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(userData);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Chargement...</div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, theme, setTheme }}>
      <div className="App" style={{
        '--primary-color': theme.primary_color,
        '--secondary-color': theme.secondary_color,
        '--accent-color': theme.accent_color
      }}>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
            <Route path="/" element={user ? <Dashboard /> : <Navigate to="/login" />} />
            <Route path="/analysis" element={user ? <SoilAnalysis /> : <Navigate to="/login" />} />
            <Route path="/crops" element={user ? <CropGuide /> : <Navigate to="/login" />} />
            <Route path="/amendments" element={user ? <AmendmentLibrary /> : <Navigate to="/login" />} />
            <Route path="/history" element={user ? <CorrectionHistory /> : <Navigate to="/login" />} />
            <Route path="/theme" element={user ? <ThemeEditor /> : <Navigate to="/login" />} />
            <Route path="/about" element={user ? <About /> : <Navigate to="/login" />} />
          </Routes>
        </BrowserRouter>
        <Toaster position="top-right" />
      </div>
    </AuthContext.Provider>
  );
}

import React from 'react';
export default App;