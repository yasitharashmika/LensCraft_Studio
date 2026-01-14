import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { FaPrint, FaTimes, FaSearch } from 'react-icons/fa'; 
import logo from '../assets/logo.png'; // 1. IMPORT YOUR LOGO
import '../style/Invoices.css';

function Invoices() {
  // State to handle which invoice is currently being viewed (null = no modal)
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Function to trigger the browser print dialog
  const handlePrint = () => {
    window.print();
  };

  // Dummy Data
  const invoices = [
    {
      id: 'INV-2024-001',
      client: 'Sarah Johnson',
      service: 'Wedding Photography Package',
      date: '2024-01-20',
      amount: '$2,500'
    },
    {
      id: 'INV-2024-002',
      client: 'Michael Chen',
      service: 'Passport Photo (x3)',
      date: '2024-01-21',
      amount: '$45'
    },
    {
      id: 'INV-2024-003',
      client: 'Emily Davis',
      service: 'Family Studio Session',
      date: '2024-01-21',
      amount: '$350'
    },
    {
      id: 'INV-2024-004',
      client: 'James Wilson',
      service: 'Corporate Event Coverage',
      date: '2024-01-22',
      amount: '$1,800'
    },
    {
      id: 'INV-2024-005',
      client: 'Lisa Anderson',
      service: 'Print Package',
      date: '2024-01-22',
      amount: '$120'
    }
  ];

  return (
    <div className="dashboard-container">
      <Sidebar role="Admin" />

      <div className="main-content">
        <header className="dashboard-header invoices-header">
            <div>
                <h1>Invoices</h1>
                <p>Manage all invoices</p>
            </div>
            {/* Search Bar */}
            <div className="search-box">
                <FaSearch className="search-icon" />
                <input type="text" placeholder="Search invoices..." />
            </div>
        </header>

        {/* INVOICE LIST TABLE */}
        <div className="invoice-table-container">
            <h3 style={{margin: '0 0 20px 0', color: 'white'}}>All Invoices</h3>
            <table className="invoice-table">
                <thead>
                    <tr>
                        <th>Invoice ID</th>
                        <th>Client</th>
                        <th>Service</th>
                        <th>Date</th>
                        <th>Amount</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {invoices.map((inv) => (
                        <tr key={inv.id}>
                            <td className="inv-id">{inv.id}</td>
                            <td>{inv.client}</td>
                            <td>{inv.service}</td>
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
                    ))}
                </tbody>
            </table>
        </div>

        {/* --- MODAL POPUP --- */}
        {selectedInvoice && (
            <div className="modal-overlay">
                <div className="invoice-modal">
                    {/* Modal Header */}
                    <div className="modal-header">
                        <div className="studio-brand">
                            {/* 2. REPLACED ICON WITH IMAGE TAG */}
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
                        <h3>Invoice {selectedInvoice.id}</h3>
                        <p className="modal-date">{selectedInvoice.date}</p>

                        <div className="client-section">
                            <h4>Client Information</h4>
                            <p>{selectedInvoice.client}</p>
                        </div>

                        <div className="modal-table-wrapper">
                            <table className="modal-table">
                                <thead>
                                    <tr>
                                        <th>Service</th>
                                        <th style={{textAlign: 'right'}}>Amount</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>{selectedInvoice.service}</td>
                                        <td style={{textAlign: 'right'}}>{selectedInvoice.amount}</td>
                                    </tr>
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