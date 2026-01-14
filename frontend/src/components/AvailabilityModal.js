import React, { useState } from 'react';
import { FaChevronLeft, FaChevronRight, FaCheckCircle, FaTimesCircle, FaTimes } from 'react-icons/fa';
import '../style/AvailabilityModal.css';

function AvailabilityModal({ onClose, onSelectDate }) {
  // 1. State for the currently visible month in the calendar
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(null);

  // Mock Data (You can expand this logic later to fetch real data)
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

  // 2. Logic to Switch Months
  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  // 3. Logic to calculate days for the SPECIFIC month being viewed
  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const days = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay(); // 0 = Sunday, 1 = Monday...
    return { days, firstDay };
  };

  const { days, firstDay } = getDaysInMonth(currentMonth);

  // Formatting date string for data lookup (YYYY-MM-DD)
  const formatDate = (day) => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth() + 1;
    return `${year}-${month < 10 ? '0' + month : month}-${day < 10 ? '0' + day : day}`;
  };

  const handleDateClick = (day) => {
    const dateStr = formatDate(day);
    setSelectedDate(dateStr);
  };

  // Default Photographers if no specific data exists
  const defaultPhotographers = [
    { id: 1, name: 'Sarah Johnson', status: 'Available' },
    { id: 2, name: 'Michael Chen', status: 'Available' },
    { id: 3, name: 'Mike Photo', status: 'Available' }
  ];

  const currentPhotographers = selectedDate && availabilityData[selectedDate] 
    ? availabilityData[selectedDate].photographers 
    : defaultPhotographers;

  return (
    <div className="modal-overlay">
      <div className="calendar-modal">
        {/* Header */}
        <div className="modal-header">
            <div>
                <h2>Check Availability</h2>
                <p>Select a date to view photographer schedules</p>
            </div>
            <button className="close-icon-btn" onClick={onClose}>
                <FaTimes />
            </button>
        </div>

        <div className="availability-layout">
            {/* LEFT: THE CALENDAR */}
            <div className="calendar-section">
                <div className="cal-nav">
                    {/* 4. Added onClick handlers here */}
                    <button className="nav-btn" onClick={prevMonth}>
                        <FaChevronLeft />
                    </button>
                    
                    <h3>{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h3>
                    
                    <button className="nav-btn" onClick={nextMonth}>
                        <FaChevronRight />
                    </button>
                </div>

                <div className="cal-grid">
                    {/* Day Names */}
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                        <div key={d} className="cal-day-name">{d}</div>
                    ))}

                    {/* Empty slots for start of month (e.g., if month starts on Wednesday) */}
                    {[...Array(firstDay)].map((_, i) => <div key={`empty-${i}`} />)}

                    {/* Days */}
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
                    <span className="legend-item"><span className="dot red"></span> Fully Booked</span>
                </div>
            </div>

            {/* RIGHT: PHOTOGRAPHER LIST */}
            <div className="photographer-section">
                <h3>{selectedDate ? `Availability for ${selectedDate}` : 'Select a Date'}</h3>
                
                <div className="photographer-list">
                    {currentPhotographers.map((photog) => (
                        <div key={photog.id} className={`photog-card ${photog.status.toLowerCase()}`}>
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

                {selectedDate && (
                    <button 
                        className="btn-primary select-date-btn"
                        onClick={() => onSelectDate(selectedDate)}
                    >
                        Use This Date for Booking
                    </button>
                )}
            </div>
        </div>
      </div>
    </div>
  );
}

export default AvailabilityModal;