import React from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';

// This component wraps every page
const Layout = ({ children }) => {
    const navigate = useNavigate();

    // ✅ GLOBAL LOGOUT FUNCTION
    const handleLogout = () => {
        // Optional: Add a confirmation check
        // if (window.confirm("Are you sure you want to log out?")) { ... }
        
        localStorage.removeItem('user'); // Clear data
        navigate('/'); // Redirect to Login
    };

    return (
        <div className="dashboard-container">
            {/* Sidebar with the Logout Logic passed in */}
            <Sidebar onLogout={handleLogout} />

            {/* The specific page content goes here */}
            <div className="main-content">
                {children}
            </div>
        </div>
    );
};

export default Layout;