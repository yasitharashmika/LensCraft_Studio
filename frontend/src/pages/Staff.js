import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout'; // ✅ 1. Import Layout
import { FaUserPlus, FaTrash } from 'react-icons/fa'; 
import { registerUser, deleteUser, getAllStaff } from '../services/api'; 
import DeleteModal from '../components/DeleteModal';
import SuccessModal from '../components/SuccessModal'; 
import '../style/Staff.css';

function Staff() {
  // Note: We REMOVED useLocation and useNavigate from here because Layout handles it now.

  const [formData, setFormData] = useState({
    name: '',
    role: 'Photographer', 
    email: ''
  });

  const [staffList, setStaffList] = useState([]); 
  const [loading, setLoading] = useState(false);

  // --- DELETE MODAL STATE ---
  const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // --- SUCCESS MODAL STATE ---
  const [isSuccessModalOpen, setSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
        const response = await getAllStaff();
        if (response && response.data) {
            setStaffList(response.data);
        }
    } catch (error) {
        console.error("Error fetching staff:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    setLoading(true);

    try {
        const response = await registerUser(formData);

        if (response && response.responseCode === 'CREATED') {
            fetchUsers(); 
            setFormData({ name: '', role: 'Photographer', email: '' });
            
            setSuccessMessage(`Account for ${response.data.name} created successfully!`);
            setSuccessModalOpen(true);
            
        } else {
            alert('Error: ' + response.message);
        }

    } catch (error) {
        console.error("Registration failed:", error);
        alert('Failed to create account.');
    } finally {
        setLoading(false);
    }
  };

  const initiateDelete = (id) => {
    setStaffToDelete(id);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!staffToDelete) return;
    
    setIsDeleting(true);

    try {
        await deleteUser(staffToDelete);
        setStaffList(staffList.filter(staff => staff.id !== staffToDelete));
        setDeleteModalOpen(false);
        setStaffToDelete(null);
        
    } catch (error) {
        console.error("Delete failed:", error);
        alert("Failed to delete user.");
    } finally {
        setIsDeleting(false);
    }
  };

  return (
    // ✅ 2. Wrap everything in Layout
    <Layout>
        <header className="dashboard-header">
            <h1>Staff Management</h1>
            <p>Create and manage studio accounts</p>
        </header>

        <div className="staff-layout">
            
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
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input 
                            type="email" 
                            name="email" 
                            placeholder="Ex: john@lenscraft.com" 
                            value={formData.email} 
                            onChange={handleChange} 
                            required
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

                    <div className="form-group">
                        <label>Default Password</label>
                        <input type="text" value="Studio123" disabled style={{color: '#94a3b8', background: '#0F172A'}} />
                        <small style={{color: '#64748B'}}>* Default password is Studio123</small>
                    </div>

                    <button type="submit" className="btn-primary create-btn" disabled={loading}>
                        {loading ? 'Creating...' : 'Create Account'}
                    </button>
                </form>
            </div>

            <div className="staff-list-container">
                <h3>Current Staff Members</h3>
                <div className="table-wrapper">
                    <table className="staff-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Role</th>
                                <th>Email</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {staffList.length > 0 ? (
                                staffList.map((staff) => (
                                    <tr key={staff.id}>
                                        <td>
                                            <div className="staff-name-cell">
                                                <div className="avatar-circle">
                                                    {staff.name ? staff.name.charAt(0).toUpperCase() : '?'}
                                                </div>
                                                {staff.name}
                                            </div>
                                        </td>
                                        <td>
                                            <span className={`role-badge role-${staff.role ? staff.role.toLowerCase() : 'default'}`}>
                                                {staff.role}
                                            </span>
                                        </td>
                                        <td style={{color: '#94a3b8'}}>{staff.email}</td>
                                        <td>
                                            {staff.role !== 'ADMIN' && (
                                                <button 
                                                    className="delete-icon-btn" 
                                                    onClick={() => initiateDelete(staff.id)}
                                                    style={{cursor: 'pointer'}}
                                                >
                                                    <FaTrash />
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{textAlign: 'center', padding: '20px', color: '#64748B'}}>
                                        No staff members found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>

        {/* Delete Modal */}
        <DeleteModal 
            isOpen={isDeleteModalOpen}
            onClose={() => setDeleteModalOpen(false)}
            onConfirm={confirmDelete}
            title="Delete Staff Member?"
            message="Are you sure you want to remove this account? This action cannot be undone."
            isDeleting={isDeleting}
        />

        {/* Success Modal */}
        <SuccessModal
            isOpen={isSuccessModalOpen}
            onClose={() => setSuccessModalOpen(false)}
            title="Account Created!"
            message={successMessage}
        />

    </Layout>
  );
}

export default Staff;