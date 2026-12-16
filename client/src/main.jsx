
import React from 'react';
import { createRoot } from 'react-dom/client';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes
} from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import { LoginPage } from './pages/AuthPages';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import AdminUsers from './pages/AdminUsers';
import ChangePassword from './pages/ChangePassword';

import './styles.css';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/workspace" replace />} />

          <Route path="/login" element={<LoginPage />} />

          {/* Password change is available even before normal workspace access. */}
          <Route element={
            <ProtectedRoute allowPasswordChange />
          }>
            <Route path="/change-password" element={<ChangePassword />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/workspace" element={<Layout />}>
              <Route index element={<Dashboard />} />

              <Route element={<ProtectedRoute role="admin" />}>
                <Route path="users" element={<AdminUsers />} />
              </Route>

              <Route element={<ProtectedRoute role="manager" />}>
                <Route path="employees" element={<Employees />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/workspace" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
