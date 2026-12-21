import React, { useState } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { FaBookOpen, FaBookBookmark, FaWandMagicSparkles, FaCheck } from 'react-icons/fa6';
import Generator from './pages/admin/Generator';
import Library from './pages/admin/Library';
import Login from './components/Login';
import AutoLogin from './components/AutoLogin';
import AdminLayout from './layouts/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import Clients from './pages/admin/Clients';
import Profile from './pages/admin/Profile';
import ClientPanel from './pages/client/ClientPanel';
import PlanYourBook from './pages/client/PlanYourBook';
import PublicBookReader from './pages/PublicBookReader';
import './App.css';
import { API } from './config';

// Automatically attach logged-in user's JWT token to all API requests for SaaS tenant isolation
axios.interceptors.request.use((config) => {
  if (!config.headers?.Authorization) {
    const token = sessionStorage.getItem('adminToken') || localStorage.getItem('adminToken');
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

const getAuthState = () => {
  const token = sessionStorage.getItem('adminToken') || localStorage.getItem('adminToken');
  const role = (sessionStorage.getItem('adminRole') || localStorage.getItem('adminRole') || '').toLowerCase();
  return { isLoggedIn: !!token, role };
};

const getHomePath = (role) => {
  if (role === 'superadmin') return '/superadmin';
  if (role === 'admin') return '/admin';
  return '/client';
};

const getLoginPath = (role) => {
  if (role === 'superadmin') return '/superadmin/login';
  if (role === 'admin') return '/admin/login';
  return '/client/login';
};

function RoleRoute({ allowedRole, children }) {
  const { isLoggedIn, role } = getAuthState();
  if (!isLoggedIn) {
    return <Navigate to={getLoginPath(allowedRole)} replace />;
  }
  if (role !== allowedRole) {
    return <Navigate to={getHomePath(role)} replace />;
  }
  return children;
}

export default function App() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(getAuthState().isLoggedIn);

  const handleLogout = () => {
    const currentRole = (sessionStorage.getItem('adminRole') || localStorage.getItem('adminRole') || 'client').toLowerCase();
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('adminRole');
    localStorage.removeItem('adminToken');
    localStorage.removeItem('adminRole');
    setIsLoggedIn(false);
    navigate(getLoginPath(currentRole), { replace: true });
  };

  if (window.location.pathname === '/auto-login') {
    return <AutoLogin />;
  }

  const { role } = getAuthState();
  const homePath = getHomePath(role);

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="/superadmin/login" element={<Login onLogin={() => setIsLoggedIn(true)} expectedRole="superadmin" />} />
        <Route path="/admin/login" element={<Login onLogin={() => setIsLoggedIn(true)} expectedRole="admin" />} />
        <Route path="/client/login" element={<Login onLogin={() => setIsLoggedIn(true)} expectedRole="client" />} />
        <Route path="/superadmin/*" element={<Navigate to="/superadmin/login" replace />} />
        <Route path="/admin/*" element={<Navigate to="/admin/login" replace />} />
        <Route path="/client/*" element={<Navigate to="/client/login" replace />} />
        <Route path="/login" element={<Navigate to="/client/login" replace />} />
        <Route path="/read/:id" element={<PublicBookReader />} />
      <Route path="/auto-login" element={<AutoLogin />} />
        <Route path="*" element={<Navigate to="/client/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={homePath} replace />} />
      <Route path="/login" element={<Navigate to={homePath} replace />} />
      <Route path="/superadmin/login" element={<Navigate to={homePath} replace />} />
      <Route path="/admin/login" element={<Navigate to={homePath} replace />} />
      <Route path="/client/login" element={<Navigate to={homePath} replace />} />

      {/* Super Admin Routes */}
      <Route
        path="/superadmin"
        element={
          <RoleRoute allowedRole="superadmin">
            <AdminLayout onLogout={handleLogout} />
          </RoleRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="admins" element={<Clients key="admin" mode="admin" />} />
        <Route path="clients" element={<Clients key="client" mode="client" />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Admin Routes */}
      <Route
        path="/admin"
        element={
          <RoleRoute allowedRole="admin">
            <AdminLayout onLogout={handleLogout} />
          </RoleRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="clients" element={<Clients />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      {/* Client Routes */}
      <Route
        path="/client"
        element={
          <RoleRoute allowedRole="client">
            <AdminLayout onLogout={handleLogout} />
          </RoleRoute>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="generator" element={<Generator />} />
        <Route path="templates" element={<ClientPanel />} />
        <Route path="plan-book" element={<PlanYourBook />} />
        <Route path="library" element={<Library />} />
        <Route path="profile" element={<Profile />} />
      </Route>

      <Route path="/read/:id" element={<PublicBookReader />} />
      <Route path="/auto-login" element={<AutoLogin />} />
      <Route path="*" element={<Navigate to={homePath} replace />} />
    </Routes>
  );
}

