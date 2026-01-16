import React, { useState, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight, FaCheckCircle, FaTimesCircle, FaTimes, FaStore, FaUserTie, FaBan } from 'react-icons/fa';
import { getBookedPhotographers, getAllStaff } from '../services/api'; 
import '../style/AvailabilityModal.css';

function AvailabilityModal({ onClose, onSelectDate, isEventBooking }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedPhotog, setSelectedPhotog] = useState(null);
  
  // State for Dynamic Data
  const [photographers, setPhotographers] = useState([]); 
  const [bookedList, setBookedList] = useState([]); 
  const [loading, setLoading] = useState(false);

  // ✅ FIX: Fetch and Filter Photographers Correctly
  useEffect(() => {
    const fetchStaff = async () => {
        try {
            const response = await getAllStaff();
            console.log("All Staff Response:", response); // Debugging log

            if (response && response.data) {
                // ✅ FIX: Convert role to uppercase to match database ("PHOTOGRAPHER")
                const photogs = response.data.filter(user => 
                    user.role && user.role.toUpperCase() === 'PHOTOGRAPHER'
                );
                setPhotographers(photogs);
            }
        } catch (error) {
            console.error("Failed to load staff:", error);
        }
    };

    fetchStaff();
  }, []);

  // --- CALENDAR LOGIC ---
  const nextMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  const prevMonth = () => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    return { days, firstDay };
  };

  const { days, firstDay } = getDaysInMonth(currentMonth);

  const formatDate = (day) => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth() + 1;
    return `${year}-${month < 10 ? '0' + month : month}-${day < 10 ? '0' + day : day}`;
  };

  // --- HANDLE DATE CLICK ---
  const handleDateClick = async (day) => {
    const dateStr = formatDate(day);
    setSelectedDate(dateStr);
    setSelectedPhotog(null);
    
    // Fetch booked photographers for this date from the Database
    if (isEventBooking) {
        setLoading(true);
        try {
            const booked = await getBookedPhotographers(dateStr);
            // Ensure we are setting an array (handle API response structure)
            setBookedList(Array.isArray(booked) ? booked : []); 
        } catch (error) {
            console.error("Error fetching booked photographers", error);
            setBookedList([]);
        } finally {
            setLoading(false);
        }
    }
  };

  return (
    <div className="modal-overlay">
      <div className="calendar-modal">
        <div className="modal-header">
            <div>
                <h2>Check Availability</h2>
                <p>
                    {isEventBooking 
                        ? "Select a date and a photographer for the event" 
                        : "Select a date for the appointment"}
                </p>
            </div>
            <button className="close-icon-btn" onClick={onClose}>
                <FaTimes />
            </button>
        </div>

        <div className="availability-layout">
            {/* LEFT: CALENDAR */}
            <div className="calendar-section">
                <div className="cal-nav">
                    <button className="nav-btn" onClick={prevMonth}><FaChevronLeft /></button>
                    <h3>{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                    <button className="nav-btn" onClick={nextMonth}><FaChevronRight /></button>
                </div>

                <div className="cal-grid">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="cal-day-name">{d}</div>
                    ))}
                    {[...Array(firstDay)].map((_, i) => <div key={`empty-${i}`} />)}
                    {[...Array(days)].map((_, i) => {
                        const day = i + 1;
                        const dateStr = formatDate(day);
                        const isSelected = selectedDate === dateStr;

                        return (
                            <div 
                                key={day} 
                                className={`cal-day ${isSelected ? 'selected' : ''}`}
                                onClick={() => handleDateClick(day)}
                            >
                                {day}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* RIGHT: INFO PANEL */}
            <div className="photographer-section">
                <h3>{selectedDate ? `Date: ${selectedDate}` : 'Select a Date'}</h3>
                
                {loading ? (
                    <p style={{color: '#94a3b8', fontStyle: 'italic', marginTop: '20px'}}>Checking availability...</p>
                ) : (
                    <>
                        {/* EVENT BOOKING: SHOW PHOTOGRAPHERS */}
                        {isEventBooking ? (
                            <div className="photographer-list">
                                {selectedDate ? (
                                    photographers.length > 0 ? (
                                        // Map through the fetched photographers
                                        photographers.map((photog) => {
                                            // Check if this photographer is booked
                                            const isBooked = bookedList.includes(photog.name);

                                            return (
                                                <div 
                                                    key={photog.id} 
                                                    // ✅ Block selection if booked
                                                    onClick={() => !isBooked && setSelectedPhotog(photog)}
                                                    className={`photog-card ${isBooked ? 'booked' : 'available'} ${selectedPhotog?.id === photog.id ? 'selected' : ''}`}
                                                >
                                                    <div className="photog-info">
                                                        <div className="avatar-small">
                                                            {isBooked ? <FaBan /> : <FaUserTie />}
                                                        </div>
                                                        <span style={{textDecoration: isBooked ? 'line-through' : 'none'}}>
                                                            {photog.name}
                                                        </span>
                                                    </div>
                                                    <div className="status-pill">
                                                        {isBooked ? (
                                                            <><FaTimesCircle /> Booked</>
                                                        ) : (
                                                            <><FaCheckCircle /> Available</>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <p style={{color: '#64748B', textAlign: 'center', marginTop: '20px'}}>
                                            No photographers found in database.
                                        </p>
                                    )
                                ) : (
                                    <p style={{color: '#64748B'}}>Please pick a date first.</p>
                                )}
                            </div>
                        ) : (
                            // STANDARD BOOKING (Non-Event)
                            <div className="studio-status-box">
                                <div className="status-icon-large available">
                                    <FaStore />
                                </div>
                                <p>The studio is open for this date.</p>
                            </div>
                        )}
                    </>
                )}

                {/* CONFIRM BUTTON */}
                {selectedDate && (
                    <button 
                        className="btn-primary select-date-btn"
                        onClick={() => onSelectDate(selectedDate, selectedPhotog)}
                        // Disable if Event mode AND no photographer selected
                        disabled={isEventBooking && !selectedPhotog}
                        style={{
                            opacity: (isEventBooking && !selectedPhotog) ? 0.5 : 1,
                            cursor: (isEventBooking && !selectedPhotog) ? 'not-allowed' : 'pointer'
                        }}
                    >
                        {isEventBooking 
                            ? (selectedPhotog ? `Book ${selectedPhotog.name}` : 'Select a Photographer')
                            : 'Confirm Date'}
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}

export default AvailabilityModal;