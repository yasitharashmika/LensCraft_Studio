import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { FaUserPlus, FaTrash, FaUserShield } from 'react-icons/fa'; 
import '../style/Staff.css';

function Staff() {
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    role: 'Photographer', // Default
    email: ''
  });

  // Dummy Staff Data
  const [staffList, setStaffList] = useState([
    { id: 1, name: 'Admin User', username: 'admin', role: 'Admin', email: 'admin@lenscraft.com' },
    { id: 2, name: 'Sarah Cashier', username: 'sarah_c', role: 'Cashier', email: 'sarah@lenscraft.com' },
    { id: 3, name: 'Mike Photo', username: 'mike_p', role: 'Photographer', email: 'mike@lenscraft.com' }
  ]);

  // Handle Input Change
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle "Add Staff" Submit
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.username) return;

    const newStaff = {
      id: Date.now(),
      ...formData
    };

    setStaffList([...staffList, newStaff]);
    // Reset form
    setFormData({ name: '', username: '', role: 'Photographer', email: '' });
    alert('Staff account created successfully!');
  };

  // Handle Delete
  const handleDelete = (id) => {
    setStaffList(staffList.filter(staff => staff.id !== id));
  };

  return (
    <div className="dashboard-container">
      <Sidebar role="Admin" />

      <div className="main-content">
        <header className="dashboard-header">
            <h1>Staff Management</h1>
            <p>Create and manage studio accounts</p>
        </header>

        <div className="staff-layout">
            
            {/* 1. CREATE STAFF FORM */}
            <div className="card staff-form-card">
                <div className="form-header">
                    <FaUserPlus className="form-icon" />
                    <h3>Create New Account</h3>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Full Name</label>
                        <input 
                            type="text" 
                            name="name" 
                            placeholder="Ex: John Doe" 
                            value={formData.name} 
                            onChange={handleChange} 
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Username</label>
                            <input 
                                type="text" 
                                name="username" 
                                placeholder="Ex: john_d" 
                                value={formData.username} 
                                onChange={handleChange} 
                            />
                        </div>
                        <div className="form-group">
                            <label>Assign Role</label>
                            <select name="role" value={formData.role} onChange={handleChange}>
                                <option value="Admin">Admin</option>
                                <option value="Cashier">Cashier</option>
                                <option value="Photographer">Photographer</option>
                                <option value="Editor">Editor</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input 
                            type="email" 
                            name="email" 
                            placeholder="Ex: john@lenscraft.com" 
                            value={formData.email} 
                            onChange={handleChange} 
                        />
                    </div>

                    <div className="form-group">
                        <label>Default Password</label>
                        <input type="text" value="Studio123" disabled style={{color: '#94a3b8', background: '#0F172A'}} />
                        <small style={{color: '#64748B'}}>* Default password is Studio123</small>
                    </div>

                    <button type="submit" className="btn-primary create-btn">
                        Create Account
                    </button>
                </form>
            </div>

            {/* 2. STAFF LIST TABLE */}
            <div className="staff-list-container">
                <h3>Current Staff Members</h3>
                <div className="table-wrapper">
                    <table className="staff-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Username</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {staffList.map((staff) => (
                                <tr key={staff.id}>
                                    <td>
                                        <div className="staff-name-cell">
                                            <div className="avatar-circle">{staff.name.charAt(0)}</div>
                                            {staff.name}
                                        </div>
                                    </td>
                                    <td>
                                        <span className={`role-badge role-${staff.role.toLowerCase()}`}>
                                            {staff.role}
                                        </span>
                                    </td>
                                    <td style={{color: '#94a3b8'}}>@{staff.username}</td>
                                    <td>
                                        {staff.role !== 'Admin' && (
                                            <button 
                                                className="delete-icon-btn" 
                                                onClick={() => handleDelete(staff.id)}
                                                title="Remove Account"
                                            >
                                                <FaTrash />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}

export default Staff;