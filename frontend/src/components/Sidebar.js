import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom'; 
import { 
    FaHome, FaCashRegister, FaCalendarAlt, FaTasks, 
    FaSignOutAlt, FaUserCircle, FaFileInvoiceDollar, 
    FaUserShield, FaIndent, FaOutdent 
} from 'react-icons/fa'; 
import logo from '../assets/logo.png'; // 1. IMPORT YOUR LOGO
import '../style/Sidebar.css'; 

function Sidebar({ role, onLogout }) {
  const location = useLocation(); 
  const [collapsed, setCollapsed] = useState(false);

  const isActive = (path) => location.pathname === path ? 'nav-item active' : 'nav-item';

  useEffect(() => {
    const width = collapsed ? '80px' : '260px';
    document.documentElement.style.setProperty('--sidebar-width', width);
  }, [collapsed]);

  return (
    <div className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      
      {/* HEADER */}
      <div className="sidebar-header">
        <div className="logo-section">
            {/* 2. USE THE IMAGE TAG HERE */}
            <img src={logo} alt="LensCraft" className="sidebar-logo-img" />
            
            {!collapsed && <h2 className="logo-text">LensCraft</h2>}
        </div>
        
        <button className="toggle-btn" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <FaIndent /> : <FaOutdent />}
        </button>
      </div>

      {/* NAVIGATION MENU */}
      <div className="nav-menu">
        <Link to="/dashboard" style={{ textDecoration: 'none' }} title="Dashboard">
            <div className={isActive('/dashboard')}>
                <FaHome className="nav-icon" />
                {!collapsed && <span>Dashboard</span>}
            </div>
        </Link>

        {(role === 'Cashier' || role === 'Admin') && (
          <Link to="/pos" style={{ textDecoration: 'none' }} title="Point of Sale">
            <div className={isActive('/pos')}>
                <FaCashRegister className="nav-icon" />
                {!collapsed && <span>New Order</span>}
            </div>
          </Link>
        )}

        {(role === 'Photographer' || role === 'Admin') && (
          <Link to="/schedule" style={{ textDecoration: 'none' }} title="Schedule">
            <div className={isActive('/schedule')}>
                <FaCalendarAlt className="nav-icon" />
                {!collapsed && <span>Schedule</span>}
            </div>
          </Link>
        )}

        {(role === 'Editor' || role === 'Admin') && (
            <Link to="/tasks" style={{ textDecoration: 'none' }} title="Tasks">
                <div className={isActive('/tasks')}>
                    <FaTasks className="nav-icon" />
                    {!collapsed && <span>Tasks</span>}
                </div>
            </Link>
        )}

        {(role === 'Admin' || role === 'Cashier') && (
            <Link to="/invoices" style={{ textDecoration: 'none' }} title="Invoices">
                <div className={isActive('/invoices')}>
                    <FaFileInvoiceDollar className="nav-icon" />
                    {!collapsed && <span>Invoices</span>}
                </div>
            </Link>
        )}

        {role === 'Admin' && (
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
                    <span className="user-name">User</span>
                    <span className="user-role">{role || 'Staff'}</span>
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