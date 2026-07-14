import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Auth from './Auth';
import AdminDashboard from './AdminDashboard';
import StudentDashboard from './StudentDashboard';

export default function App() {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/admin" element={<AdminDashboard />} />
      <Route path="/dashboard" element={<StudentDashboard />} />
      <Route path="*" element={<Navigate to="/auth" replace />} />
    </Routes>
  );
}