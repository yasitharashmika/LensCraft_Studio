import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom'; 
import { 
    FaHome, FaCashRegister, FaCalendarAlt, FaTasks, 
    FaSignOutAlt, FaUserCircle, FaFileInvoiceDollar, 
    FaUserShield, FaIndent, FaOutdent 
} from 'react-icons/fa'; 
import logo from '../assets/logo.png'; 
import '../style/Sidebar.css'; 

function Sidebar({ onLogout }) {
  const location = useLocation(); 
  const [collapsed, setCollapsed] = useState(false);
  
  // Get User from LocalStorage
  const [currentUser, setCurrentUser] = useState(() => {
      const storedUser = localStorage.getItem('user');
      return storedUser ? JSON.parse(storedUser) : { name: 'Guest', role: 'Staff' };
  });

  const isActive = (path) => location.pathname === path ? 'nav-item active' : 'nav-item';

  // Handle CSS variable for sidebar width (for main content adjustment)
  useEffect(() => {
    const width = collapsed ? '80px' : '260px';
    document.documentElement.style.setProperty('--sidebar-width', width);
  }, [collapsed]);

  const userRole = currentUser.role ? currentUser.role.toUpperCase() : '';
  const displayRole = userRole.charAt(0).toUpperCase() + userRole.slice(1).toLowerCase();

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      
      {/* HEADER */}
      <div className="sidebar-header">
        <div className="logo-section">
            <img src={logo} alt="LensCraft" className="sidebar-logo-img" />
            {!collapsed && <h2 className="logo-text">LensCraft</h2>}
        </div>
        
        <button className="toggle-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <FaIndent /> : <FaOutdent />}
        </button>
      </div>

      {/* NAVIGATION MENU */}
      <div className="nav-menu">
        
        {/* 1. DASHBOARD -> ADMIN ONLY */}
        {userRole === 'ADMIN' && (
            <Link to="/dashboard" style={{ textDecoration: 'none' }} title="Dashboard">
                <div className={isActive('/dashboard')}>
                    <FaHome className="nav-icon" />
                    {!collapsed && <span>Dashboard</span>}
                </div>
            </Link>
        )}

        {/* 2. POS -> CASHIER ONLY (Hidden from Admin) */}
        {userRole === 'CASHIER' && (
          <Link to="/pos" style={{ textDecoration: 'none' }} title="Point of Sale">
            <div className={isActive('/pos')}>
                <FaCashRegister className="nav-icon" />
                {!collapsed && <span>New Order</span>}
            </div>
          </Link>
        )}

        {/* 3. SCHEDULE -> PHOTOGRAPHER ONLY (Hidden from Admin) */}
        {userRole === 'PHOTOGRAPHER' && (
          <Link to="/schedule" style={{ textDecoration: 'none' }} title="Schedule">
            <div className={isActive('/schedule')}>
                <FaCalendarAlt className="nav-icon" />
                {!collapsed && <span>Schedule</span>}
            </div>
          </Link>
        )}

        {/* 4. TASKS -> EDITOR ONLY */}
        {userRole === 'EDITOR' && (
            <Link to="/tasks" style={{ textDecoration: 'none' }} title="Tasks">
                <div className={isActive('/tasks')}>
                    <FaTasks className="nav-icon" />
                    {!collapsed && <span>Tasks</span>}
                </div>
            </Link>
        )}

        {/* 5. INVOICES -> ADMIN & CASHIER */}
        {(userRole === 'ADMIN' || userRole === 'CASHIER') && (
            <Link to="/invoices" style={{ textDecoration: 'none' }} title="Invoices">
                <div className={isActive('/invoices')}>
                    <FaFileInvoiceDollar className="nav-icon" />
                    {!collapsed && <span>Invoices</span>}
                </div>
            </Link>
        )}

        {/* 6. STAFF -> ADMIN ONLY */}
        {userRole === 'ADMIN' && (
            <Link to="/staff" style={{ textDecoration: 'none' }} title="Staff">
                <div className={isActive('/staff')}>
                    <FaUserShield className="nav-icon" />
                    {!collapsed && <span>Staff Accounts</span>}
                </div>
            </Link>
        )}
      </div>

      {/* FOOTER */}
      <div className="sidebar-footer">
        <div className="user-profile">
            <FaUserCircle size={24} className="profile-icon" style={{ marginRight: collapsed ? 0 : '10px', color: '#94a3b8' }} />
            {!collapsed && (
                <div className="user-info">
                    <span className="user-name">{currentUser.name}</span>
                    <span className="user-role">{displayRole}</span>
                </div>
            )}
        </div>
        
        <button className="logout-btn" onClick={onLogout} title="Logout">
          <FaSignOutAlt />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
}

export default Sidebar;