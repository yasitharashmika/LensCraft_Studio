import React from 'react';
import Sidebar from '../components/Sidebar';
import { useNavigate, useLocation } from 'react-router-dom';
import StatsCards from '../components/StatsCards';    
import RevenueChart from '../components/RevenueChart'; 
import RecentOrders from '../components/RecentOrders'; 
import '../style/Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get the role passed from Login (default to Admin if undefined)
  const userRole = location.state?.role || 'Admin';

  const handleLogout = () => {
    navigate('/');
  };

  // Get today's date for the header
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <div className="dashboard-container">
      {/* 1. Sidebar with Role and Logout handler */}
      <Sidebar role={userRole} onLogout={handleLogout} />

      {/* 2. Main Content Area */}
      <div className="main-content">
        <header className="dashboard-header">
            <div>
                <h1>Dashboard</h1>
                <p>Welcome back, {userRole}</p>
            </div>
            <div className="date-display">
                {today}
            </div>
        </header>
        
        {/* 3. Dashboard Widgets Section */}
        <div className="content-area">
            {/* Top Row: 4 Statistics Cards */}
            <StatsCards />

            {/* Middle Row: Revenue Chart */}
            <RevenueChart />

            {/* Bottom Row: Recent Orders Table */}
            <RecentOrders />
        </div>
      </div>
    </div>
  );
}

export default Dashboard;