import React, { JSX } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import DoctorDashboard from './pages/DoctorDashboard';
import ResearchDashboard from './pages/ResearchDashboard';
import AdminPanel from './pages/AdminPanel';
import Login from './pages/Login';
import AddPatient from './pages/AddPatient';
import ProgressionAnalysis from './pages/ProgressionAnalysis';
import FleetDashboard from './pages/FleetDashboard';

const getUser = () => {
  const stored = localStorage.getItem('ophtha_user');
  return stored ? JSON.parse(stored) : null;
};

const ProtectedRoute = ({ children, allowedRoles }: { children: JSX.Element; allowedRoles: string[] }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" />;
  if (!allowedRoles.includes(user.role)) return <Navigate to="/login" />;
  return children;
};

const AppLayout = ({ children }: { children: JSX.Element }) => (
  <div className="min-h-screen relative overflow-hidden bg-gray-950">
    {/* 🌌 Animated Background Orbs */}
    <div className="bg-orb top-[-10%] left-[-10%] bg-teal-500/20"></div>
    <div className="bg-orb bottom-[-20%] right-[-10%] bg-blue-600/10"></div>
    <div className="bg-orb top-1/2 left-1/2 translate-x-[-50%] translate-y-[-50%] bg-purple-600/5"></div>

    <Navbar />
    <div className="container mx-auto px-6 py-10 relative z-10">
      {children}
    </div>
  </div>
);

function App() {
  const user = getUser();

  return (
    <Router>
      <Routes>
        {/* Login Page */}
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />

        {/* Doctor Dashboard */}
        <Route path="/" element={
          <ProtectedRoute allowedRoles={['doctor', 'admin']}>
            <AppLayout><DoctorDashboard /></AppLayout>
          </ProtectedRoute>
        } />

        {/* Add Patient Page - same access as Doctor */}
        <Route path="/add-patient" element={
          <ProtectedRoute allowedRoles={['doctor', 'admin']}>
            <AppLayout><AddPatient /></AppLayout>
          </ProtectedRoute>
        } />

        {/* AI Progression Analysis */}
        <Route path="/progression" element={
          <ProtectedRoute allowedRoles={['doctor', 'admin']}>
            <AppLayout><ProgressionAnalysis /></AppLayout>
          </ProtectedRoute>
        } />

        {/* Research Dashboard */}
        <Route path="/research" element={
          <ProtectedRoute allowedRoles={['researcher', 'admin']}>
            <AppLayout><ResearchDashboard /></AppLayout>
          </ProtectedRoute>
        } />

        {/* Fleet Command Dashboard (CMO) */}
        <Route path="/fleet" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AppLayout><FleetDashboard /></AppLayout>
          </ProtectedRoute>
        } />

        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;