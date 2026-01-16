import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout'; // ✅ Import Layout
import StatsCards from '../components/StatsCards';    
import RevenueChart from '../components/RevenueChart'; 
import RecentOrders from '../components/RecentOrders'; 
import '../style/Dashboard.css';

function Dashboard() {
  // We don't need useNavigate or handleLogout here anymore (Layout handles it)

  // ✅ Get User Info for the Welcome Message
  const [user, setUser] = useState({ name: 'User', role: 'Admin' });

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        console.error("Failed to load user data");
      }
    }
  }, []);

  // Get today's date for the header
  const today = new Date().toLocaleDateString('en-US', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    // ✅ Wrap everything in Layout
    <Layout>
      <header className="dashboard-header">
          <div>
              <h1>Dashboard</h1>
              {/* Show actual User Name and Role */}
              <p>Welcome back, {user.name} <span style={{color: '#64748B'}}>({user.role})</span></p>
          </div>
          <div className="date-display">
              {today}
          </div>
      </header>
      
      {/* Dashboard Widgets Section */}
      <div className="content-area">
          {/* Top Row: 4 Statistics Cards */}
          <StatsCards />

          {/* Middle Row: Revenue Chart */}
          <RevenueChart />

          {/* Bottom Row: Recent Orders Table */}
          <RecentOrders />
      </div>
    </Layout>
  );
}

export default Dashboard;