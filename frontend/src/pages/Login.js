import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import { loginUser } from '../services/api'; 
import '../style/Login.css';
import logo from '../assets/logo.png'; 

function Login() {
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(''); 
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(''); 
    setLoading(true); 

    try {
        const response = await loginUser(email, password);
        
        console.log("Login Successful:", response);

        if (response && response.data) {
            const userData = response.data;
            // Normalize role to uppercase to prevent case sensitivity issues
            const userRole = userData.role ? userData.role.toUpperCase() : ''; 

            // 1. Store user info in localStorage
            localStorage.setItem('user', JSON.stringify(userData));

            // 2. Redirect based on Role
            if (userRole === 'PHOTOGRAPHER') {
                navigate('/schedule');
            } else if (userRole === 'CASHIER') {
                navigate('/pos');
            } else if (userRole === 'EDITOR') {
                // ✅ UPDATE: Redirect Editors to the Tasks page
                navigate('/tasks');
            } else {
                // Admin or others go to Dashboard
                navigate('/dashboard');
            }

        } else {
            setError("Login failed: No data received.");
        }

    } catch (err) {
        console.error("Login Failed:", err);
        setError(err.message || "Invalid Email or Password");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="card login-card">
        
        <div className="logo-container">
            <img src={logo} alt="LensCraft Logo" className="login-logo" />
        </div>

        <h2 style={{ textAlign: 'center', marginBottom: '10px' }}>Welcome Back</h2>
        <p style={{ textAlign: 'center', color: '#94a3b8', marginTop: '-10px', marginBottom: '20px' }}>
            Sign in to your LensCraft account
        </p>

        {/* Error Message */}
        {error && (
            <div style={{
                backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                color: '#EF4444', 
                padding: '10px', 
                borderRadius: '5px', 
                marginBottom: '15px', 
                fontSize: '14px', 
                textAlign: 'center'
            }}>
                {error}
            </div>
        )}

        <form onSubmit={handleLogin}>
            <label>Email Address</label>
            <input 
                type="email" 
                placeholder="Enter your email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
            />

            <label>Password</label>
            <input 
                type="password" 
                placeholder="Enter your password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
            />

            <button 
                type="submit" 
                className="btn-primary" 
                style={{ width: '100%', marginTop: '20px', opacity: loading ? 0.7 : 1 }}
                disabled={loading}
            >
                {loading ? 'Signing In...' : 'Sign In'}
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