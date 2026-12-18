import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import POS from './pages/POS';
import Schedule from './pages/Schedule';
import Tasks from './pages/Tasks';
import Invoices from './pages/Invoices';
import Staff from './pages/Staff';
import { UploadProvider } from './context/UploadContext'; // ✅ Import
import UploadWidget from './components/UploadWidget';     // ✅ Import


function App() {
  return (
    <UploadProvider>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/pos" element={<POS />} />
          <Route path="/schedule" element={<Schedule />} />
          <Route path="/tasks" element={<Tasks />} />
          <Route path="/invoices" element={<Invoices />} />
          <Route path="/staff" element={<Staff />} />
        </Routes>
        
        {/* ✅ Widget persists globally */}
        <UploadWidget /> 
      </Router>
    </UploadProvider>
  );
}

export default App;
