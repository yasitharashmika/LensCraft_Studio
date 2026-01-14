import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; // Import navigation hook
import '../style/Login.css';
import logo from '../assets/logo.png'; 

function Login() {
  const navigate = useNavigate(); // Initialize navigation
  const [role, setRole] = useState('Admin');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    
    // In a real app, you would verify username/password with your Backend here.
    // For now, we simulate a successful login:
    
    console.log("Logging in as:", role);
    
    // Navigate to Dashboard and pass the selected role
    navigate('/dashboard', { state: { role: role } });
  };

  return (
    <div className="login-container">
      <div className="card login-card">
        
        {/* Logo Image */}
        <div className="logo-container">
            <img src={logo} alt="LensCraft Logo" className="login-logo" />
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>Welcome Back</h2>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginTop: '-10px', marginBottom: '20px' }}>
            Sign in to your LensCraft account
        </p>

        <form onSubmit={handleLogin}>
            <label>Username</label>
            <input 
                type="text" 
                placeholder="Enter your username" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
            />

            <label>Password</label>
            <input 
                type="password" 
                placeholder="Enter your password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <label>Select Your Role</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Admin">Admin</option>
                <option value="Cashier">Cashier</option>
                <option value="Photographer">Photographer</option>
                <option value="Editor">Editor</option>
            </select>

            <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '10px' }}>
                Sign In
            </button>
            
            <p style={{textAlign: 'center', fontSize: '12px', color: '#06B6D4', marginTop: '15px', cursor: 'pointer'}}>
                Forgot your password?
            </p>
        </form>
      </div>
    </div>
  );
}

export default Login;