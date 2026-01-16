import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; 
import Sidebar from '../components/Sidebar';
import { FaPrint, FaTimes, FaSearch } from 'react-icons/fa'; 
import logo from '../assets/logo.png'; 
import { getAllInvoices } from '../services/api'; // ✅ Import API function
import '../style/Invoices.css';

function Invoices() {
  const navigate = useNavigate(); 

  // State to handle which invoice is currently being viewed
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  
  // ✅ State for Real Data
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // ✅ Fetch Invoices on Component Mount
  useEffect(() => {
    fetchInvoices();
  }, []);

  const fetchInvoices = async () => {
    try {
      const response = await getAllInvoices();
      if (response && response.data) {
        // Map backend data to frontend structure
        const mappedInvoices = response.data.map(order => ({
            id: `INV-${order.id}`, // Format ID like INV-1
            dbId: order.id,        // Keep original ID
            client: order.clientName,
            // Create a summary string of services (e.g., "Passport, 4R Print")
            service: order.items.map(item => item.serviceName).join(', '), 
            date: order.orderDate,
            amount: `$${order.totalAmount}`,
            // Store full object details for the modal
            fullDetails: order 
        }));
        // Sort by newest first (reverse array)
        setInvoices(mappedInvoices.reverse());
      }
    } catch (error) {
      console.error("Failed to load invoices");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  const handlePrint = () => {
    window.print();
  };

  // ✅ Filter logic for Search
  const filteredInvoices = invoices.filter(inv => 
    inv.client.toLowerCase().includes(searchTerm.toLowerCase()) ||
    inv.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="dashboard-container">
      <Sidebar role="Admin" onLogout={handleLogout} />

      <div className="main-content">
        <header className="dashboard-header invoices-header">
            <div>
                <h1>Invoices</h1>
                <p>Manage all invoices</p>
            </div>
            {/* Search Bar */}
            <div className="search-box">
                <FaSearch className="search-icon" />
                <input 
                    type="text" 
                    placeholder="Search client or ID..." 
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
        </header>

        {/* INVOICE LIST TABLE */}
        <div className="invoice-table-container">
            <h3 style={{margin: '0 0 20px 0', color: 'white'}}>All Invoices</h3>
            
            {loading ? (
                <p style={{color: '#94a3b8', textAlign: 'center'}}>Loading invoices...</p>
            ) : (
                <table className="invoice-table">
                    <thead>
                        <tr>
                            <th>Invoice ID</th>
                            <th>Client</th>
                            <th>Service Summary</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredInvoices.length > 0 ? (
                            filteredInvoices.map((inv) => (
                                <tr key={inv.id}>
                                    <td className="inv-id">{inv.id}</td>
                                    <td>{inv.client}</td>
                                    {/* Truncate long service lists */}
                                    <td>
                                        {inv.service.length > 30 
                                            ? inv.service.substring(0, 30) + '...' 
                                            : inv.service}
                                    </td>
                                    <td>{inv.date}</td>
                                    <td className="inv-amount">{inv.amount}</td>
                                    <td>
                                        <button 
                                            className="view-btn"
                                            onClick={() => setSelectedInvoice(inv)}
                                        >
                                            View
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" style={{textAlign:'center', color: '#64748B', padding:'20px'}}>
                                    No invoices found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            )}
        </div>

        {/* --- MODAL POPUP --- */}
        {selectedInvoice && (
            <div className="modal-overlay">
                <div className="invoice-modal">
                    {/* Modal Header */}
                    <div className="modal-header">
                        <div className="studio-brand">
                            <img src={logo} alt="LensCraft Logo" className="invoice-logo-img" />
                            <div>
                                <h2>LensCraft Studio</h2>
                                <p>Professional Photography Services</p>
                            </div>
                        </div>
                        <button className="close-icon-btn" onClick={() => setSelectedInvoice(null)}>
                            <FaTimes />
                        </button>
                    </div>

                    {/* Invoice Details */}
                    <div className="modal-body">
                        <h3>Invoice #{selectedInvoice.dbId}</h3>
                        <p className="modal-date">{selectedInvoice.date}</p>

                        <div className="client-section">
                            <h4>Client Information</h4>
                            <p><strong>Name:</strong> {selectedInvoice.client}</p>
                            {/* Display extra details from the backend object */}
                            <p><strong>Phone:</strong> {selectedInvoice.fullDetails.clientPhone}</p>
                            <p><strong>Email:</strong> {selectedInvoice.fullDetails.clientEmail || 'N/A'}</p>
                            <p><strong>Delivery:</strong> {selectedInvoice.fullDetails.deliveryMethod}</p>
                        </div>

                        <div className="modal-table-wrapper">
                            <table className="modal-table">
                                <thead>
                                    <tr>
                                        <th>Service / Item</th>
                                        <th>Category</th>
                                        <th style={{textAlign: 'right'}}>Price</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Map through the actual items from the backend */}
                                    {selectedInvoice.fullDetails.items.map((item, index) => (
                                        <tr key={index}>
                                            <td>{item.serviceName}</td>
                                            <td style={{fontSize:'12px', color:'#94a3b8'}}>{item.category}</td>
                                            <td style={{textAlign: 'right'}}>${item.price}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="modal-total">
                            <span>Total</span>
                            <span className="total-price">{selectedInvoice.amount}</span>
                        </div>
                    </div>

                    {/* Modal Footer (Buttons) */}
                    <div className="modal-footer">
                        <button className="btn-print" onClick={handlePrint}>
                            <FaPrint style={{marginRight: '8px'}}/> Print Invoice
                        </button>
                        <button className="btn-close" onClick={() => setSelectedInvoice(null)}>
                            Close
                        </button>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
}

export default Invoices;