import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaCheckCircle, FaTimesCircle, FaTimes, FaStore } from 'react-icons/fa';
import '../style/AvailabilityModal.css';

// 1. Accept new prop: isEventBooking
function AvailabilityModal({ onClose, onSelectDate, isEventBooking }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedPhotog, setSelectedPhotog] = useState(null);

  // Mock Data
  const availabilityData = {
    '2024-01-15': { status: 'Full', photographers: [] },
    '2024-01-20': { 
        status: 'Partial', 
        photographers: [
            { id: 1, name: 'Sarah Johnson', status: 'Booked' },
            { id: 2, name: 'Michael Chen', status: 'Available' },
            { id: 3, name: 'Mike Photo', status: 'Available' }
        ] 
    },
    '2024-01-25': { 
        status: 'Available', 
        photographers: [
            { id: 1, name: 'Sarah Johnson', status: 'Available' },
            { id: 2, name: 'Michael Chen', status: 'Available' },
            { id: 3, name: 'Mike Photo', status: 'Available' }
        ] 
    }
  };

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

  const handleDateClick = (day) => {
    const dateStr = formatDate(day);
    setSelectedDate(dateStr);
    setSelectedPhotog(null);
  };

  const defaultPhotographers = [
    { id: 1, name: 'Sarah Johnson', status: 'Available' },
    { id: 2, name: 'Michael Chen', status: 'Available' },
    { id: 3, name: 'Mike Photo', status: 'Available' }
  ];

  const currentData = selectedDate ? availabilityData[selectedDate] : null;
  const currentStatus = currentData ? currentData.status : 'Available'; // Default to Available if no data
  
  const currentPhotographers = currentData 
    ? currentData.photographers 
    : defaultPhotographers;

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
                        const status = availabilityData[dateStr]?.status || 'Available';
                        const isSelected = selectedDate === dateStr;

                        return (
                            <div 
                                key={day} 
                                className={`cal-day ${status.toLowerCase()} ${isSelected ? 'selected' : ''}`}
                                onClick={() => handleDateClick(day)}
                            >
                                {day}
                                {status === 'Full' && <span className="dot red"></span>}
                                {status === 'Partial' && <span className="dot orange"></span>}
                            </div>
                        );
                    })}
                </div>
                
                <div className="cal-legend">
                    <span className="legend-item"><span className="dot green"></span> Available</span>
                    <span className="legend-item"><span className="dot orange"></span> Limited</span>
                    <span className="legend-item"><span className="dot red"></span> Full</span>
                </div>
            </div>

            {/* RIGHT: INFO PANEL */}
            <div className="photographer-section">
                <h3>{selectedDate ? `Status: ${currentStatus}` : 'Select a Date'}</h3>
                
                {/* 2. CONDITIONAL RENDERING */}
                {isEventBooking ? (
                    // SHOW PHOTOGRAPHER LIST (Only for Events)
                    <div className="photographer-list">
                        {currentPhotographers.map((photog) => (
                            <div 
                                key={photog.id} 
                                onClick={() => photog.status === 'Available' && setSelectedPhotog(photog)}
                                className={`photog-card ${photog.status.toLowerCase()} ${selectedPhotog?.id === photog.id ? 'selected' : ''}`}
                            >
                                <div className="photog-info">
                                    <div className="avatar-small">{photog.name.charAt(0)}</div>
                                    <span>{photog.name}</span>
                                </div>
                                <div className="status-pill">
                                    {photog.status === 'Available' ? <FaCheckCircle /> : <FaTimesCircle />}
                                    {photog.status}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    // SHOW SIMPLE STUDIO STATUS (For QuickID/Prints)
                    <div className="studio-status-box">
                        <div className={`status-icon-large ${currentStatus.toLowerCase()}`}>
                            <FaStore />
                        </div>
                        <p>
                            {currentStatus === 'Full' 
                                ? "The studio is fully booked on this date." 
                                : "The studio is open for walk-ins and appointments."}
                        </p>
                    </div>
                )}

                {/* 3. CONFIRM BUTTON */}
                {selectedDate && (
                    <button 
                        className="btn-primary select-date-btn"
                        onClick={() => onSelectDate(selectedDate, selectedPhotog)}
                        // Disable if Event and no Photog selected. OR if Date is Full.
                        disabled={(isEventBooking && !selectedPhotog) || currentStatus === 'Full'}
                        style={{
                            opacity: (isEventBooking && !selectedPhotog) || currentStatus === 'Full' ? 0.5 : 1,
                            cursor: 'pointer'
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