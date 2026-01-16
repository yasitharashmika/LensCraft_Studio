import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; 
import Sidebar from '../components/Sidebar';
import { FaMapMarkerAlt, FaFilter, FaCheck, FaClock, FaInfoCircle, FaTimes, FaPhone, FaEnvelope, FaDollarSign, FaBoxOpen } from 'react-icons/fa'; 
import { getSchedule, updateOrderStatus } from '../services/api'; 
import '../style/Schedule.css';

function Schedule() {
  const navigate = useNavigate(); 
  
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState({ name: '', role: '' });
  
  // Filter State
  const [filterStatus, setFilterStatus] = useState('All'); 
  const [showFilterMenu, setShowFilterMenu] = useState(false);

  // ✅ NEW: Modal State for viewing details
  const [selectedAppointment, setSelectedAppointment] = useState(null);

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
        const userObj = JSON.parse(storedUser);
        setCurrentUser(userObj);
        fetchMySchedule(userObj.name);
    } else {
        navigate('/'); 
    }
  }, [navigate]);

  const fetchMySchedule = async (photographerName) => {
    try {
        const response = await getSchedule(photographerName);
        if (response && response.data) {
            
            const mappedData = response.data.map(order => {
                // Generate Smart Note
                let noteDetails = '';
                if (order.deliveryMethod === 'Digital') {
                    noteDetails = 'Digital Delivery Only';
                } else {
                    const printItems = order.items
                        .filter(item => item.category === 'Prints')
                        .map(item => item.serviceName);
                    
                    if (printItems.length > 0) {
                        noteDetails = `Prints: ${printItems.join(', ')}`;
                    } else {
                        noteDetails = 'Standard Package';
                    }
                }

                // Determine Main Event Name (First item name usually)
                const mainEventName = order.items && order.items.length > 0 ? order.items[0].serviceName : 'General Shoot';

                return {
                    id: order.id,
                    dbId: order.id,
                    time: '09:00 AM', 
                    date: order.eventDate, 
                    client: order.clientName,
                    // ✅ Store Extra Details
                    email: order.clientEmail || 'N/A',
                    phone: order.clientPhone || 'N/A',
                    eventName: mainEventName, 
                    amount: order.totalAmount,
                    delivery: order.deliveryMethod,
                    items: order.items || [],
                    
                    type: order.items && order.items.length > 0 ? order.items[0].category : 'Event', 
                    location: order.eventLocation || 'Studio',
                    note: noteDetails,
                    status: order.status || 'Pending' 
                };
            });
            
            mappedData.sort((a, b) => new Date(a.date) - new Date(b.date));
            setAppointments(mappedData);
        }
    } catch (error) {
        console.error("Failed to load schedule");
    } finally {
        setLoading(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
      try {
          await updateOrderStatus(id, newStatus);
          setAppointments(prev => prev.map(apt => 
              apt.id === id ? { ...apt, status: newStatus } : apt
          ));
          // If modal is open, update it too
          if (selectedAppointment && selectedAppointment.id === id) {
              setSelectedAppointment(prev => ({ ...prev, status: newStatus }));
          }
      } catch (error) {
          alert("Failed to update status");
      }
  };

  const filteredAppointments = appointments.filter(apt => {
    if (filterStatus === 'All') return true;
    return apt.status === filterStatus;
  });

  return (
    <div className="dashboard-container">
      <Sidebar role={currentUser.role || "Photographer"} onLogout={handleLogout} />

      <div className="main-content">
        <header className="dashboard-header schedule-header">
            <div>
                <h1>Photographer Schedule</h1>
                <p>Upcoming shoots for {currentUser.name}</p>
            </div>
            
            <div className="filter-container" style={{position: 'relative'}}>
                <button 
                    className={`filter-btn ${showFilterMenu ? 'active' : ''}`} 
                    onClick={() => setShowFilterMenu(!showFilterMenu)}
                >
                    <FaFilter /> {filterStatus !== 'All' ? filterStatus : 'Filter'}
                </button>

                {showFilterMenu && (
                    <div className="filter-dropdown">
                        <div onClick={() => { setFilterStatus('All'); setShowFilterMenu(false); }}>All</div>
                        <div onClick={() => { setFilterStatus('Pending'); setShowFilterMenu(false); }}>Pending</div>
                        <div onClick={() => { setFilterStatus('Confirmed'); setShowFilterMenu(false); }}>Confirmed</div>
                        <div onClick={() => { setFilterStatus('Completed'); setShowFilterMenu(false); }}>Completed</div>
                        <div onClick={() => { setFilterStatus('Cancelled'); setShowFilterMenu(false); }}>Cancelled</div>
                    </div>
                )}
            </div>
        </header>

        <div className="schedule-list">
            {loading ? (
                <p style={{color:'#94a3b8', textAlign:'center', marginTop:'50px'}}>Loading schedule...</p>
            ) : filteredAppointments.length > 0 ? (
                filteredAppointments.map((apt) => (
                    <div key={apt.id} className="schedule-card">
                        
                        <div className="time-column">
                            <span className="time-text">{apt.time}</span>
                            <span className="date-text">{apt.date}</span>
                        </div>

                        <div className="info-column">
                            <div className="info-header">
                                <div>
                                    <h3 className="client-name">{apt.client}</h3>
                                    {/* Show specific Event Name instead of just Category */}
                                    <span className="event-name">{apt.eventName}</span>
                                    <span className="event-category-tag">{apt.type}</span>
                                </div>
                                
                                <select 
                                    className={`status-select ${apt.status.toLowerCase()}`}
                                    value={apt.status}
                                    onChange={(e) => handleStatusChange(apt.id, e.target.value)}
                                    disabled={apt.status === 'Completed' || apt.status === 'Cancelled'}
                                >
                                    <option value="Pending">Pending</option>
                                    <option value="Confirmed">Confirmed</option>
                                    <option value="Completed">Completed</option>
                                    <option value="Cancelled">Cancelled</option>
                                </select>
                            </div>

                            <div className="location-row">
                                <FaMapMarkerAlt className="location-icon" />
                                <span>{apt.location}</span>
                            </div>

                            {/* Action Row */}
                            <div className="card-actions">
                                {apt.note && <span className="note-text">{apt.note}</span>}
                                
                                {/* ✅ VIEW DETAILS BUTTON */}
                                <button className="btn-view-details" onClick={() => setSelectedAppointment(apt)}>
                                    <FaInfoCircle /> View Details
                                </button>
                            </div>
                        </div>
                    </div>
                ))
            ) : (
                <div style={{textAlign:'center', marginTop:'50px', color:'#64748B'}}>
                    <h3>No appointments found.</h3>
                </div>
            )}
        </div>

        {/* ✅ DETAILS MODAL */}
        {selectedAppointment && (
            <div className="modal-overlay">
                <div className="details-modal">
                    <div className="modal-header">
                        <h2>Event Details</h2>
                        <button className="close-icon-btn" onClick={() => setSelectedAppointment(null)}>
                            <FaTimes />
                        </button>
                    </div>
                    
                    <div className="modal-body-scroll">
                        {/* Event Info */}
                        <div className="detail-group">
                            <label>Event</label>
                            <h3>{selectedAppointment.eventName}</h3>
                            <span className="detail-tag">{selectedAppointment.type}</span>
                        </div>

                        <div className="detail-row-group">
                            <div className="detail-item">
                                <FaClock className="icon" />
                                <div>
                                    <span className="label">Date & Time</span>
                                    <p>{selectedAppointment.date} at {selectedAppointment.time}</p>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaMapMarkerAlt className="icon" />
                                <div>
                                    <span className="label">Location</span>
                                    <p>{selectedAppointment.location}</p>
                                </div>
                            </div>
                        </div>

                        <div className="divider"></div>

                        {/* Client Info */}
                        <h4>Client Information</h4>
                        <div className="client-info-box">
                            <p><strong>Name:</strong> {selectedAppointment.client}</p>
                            <p><FaPhone style={{marginRight:8, color:'#94a3b8'}}/> {selectedAppointment.phone}</p>
                            <p><FaEnvelope style={{marginRight:8, color:'#94a3b8'}}/> {selectedAppointment.email}</p>
                        </div>

                        <div className="divider"></div>

                        {/* Order Info */}
                        <h4>Order Details</h4>
                        <div className="detail-row-group">
                            <div className="detail-item">
                                <FaBoxOpen className="icon" />
                                <div>
                                    <span className="label">Delivery Method</span>
                                    <p>{selectedAppointment.delivery}</p>
                                </div>
                            </div>
                            <div className="detail-item">
                                <FaDollarSign className="icon" />
                                <div>
                                    <span className="label">Total Amount</span>
                                    <p>${selectedAppointment.amount}</p>
                                </div>
                            </div>
                        </div>

                        {/* Item List */}
                        <h4 style={{marginTop: '15px'}}>Items / Services</h4>
                        <ul className="item-list">
                            {selectedAppointment.items.map((item, idx) => (
                                <li key={idx}>
                                    <span>{item.serviceName}</span>
                                    <span className="item-price">${item.price}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="modal-footer">
                        <button className="btn-close-modal" onClick={() => setSelectedAppointment(null)}>Close</button>
                    </div>
                </div>
            </div>
        )}

      </div>
    </div>
  );
}

export default Schedule;