import React from 'react';
import Sidebar from '../components/Sidebar';
import { FaMapMarkerAlt, FaFilter } from 'react-icons/fa'; // Icons for location and filter
import '../style/Schedule.css';

function Schedule() {
  // Dummy data matching your image
  const appointments = [
    {
      id: 1,
      time: '09:00 AM',
      date: '2024-01-25',
      client: 'Sarah Johnson',
      type: 'Wedding',
      location: 'Grand Hotel Ballroom',
      note: 'Bring extra lighting equipment',
      status: 'Confirmed'
    },
    {
      id: 2,
      time: '02:00 PM',
      date: '2024-01-25',
      client: 'Michael Chen',
      type: 'Studio',
      location: 'Studio A',
      note: '',
      status: 'Confirmed'
    },
    {
      id: 3,
      time: '10:30 AM',
      date: '2024-01-26',
      client: 'Emily Davis',
      type: 'Family',
      location: 'Central Park',
      note: '',
      status: 'Pending'
    },
    {
      id: 4,
      time: '04:00 PM',
      date: '2024-01-26',
      client: 'James Wilson',
      type: 'Corporate',
      location: 'Corporate Office',
      note: '',
      status: 'Confirmed'
    },
    {
        id: 5,
        time: '11:00 AM',
        date: '2024-01-27',
        client: 'Lisa Anderson',
        type: 'Wedding',
        location: 'City Hall',
        note: '',
        status: 'Confirmed'
      }
  ];

  return (
    <div className="dashboard-container">
      {/* Sidebar (Fixed Left) */}
      <Sidebar role="Photographer" />

      <div className="main-content">
        {/* Header Section */}
        <header className="dashboard-header schedule-header">
            <div>
                <h1>Photographer Schedule</h1>
                <p>Your upcoming shoots</p>
            </div>
            <button className="filter-btn">
                <FaFilter />
            </button>
        </header>

        {/* Schedule List */}
        <div className="schedule-list">
            {appointments.map((apt) => (
                <div key={apt.id} className="schedule-card">
                    
                    {/* Left Side: Time */}
                    <div className="time-column">
                        <span className="time-text">{apt.time}</span>
                        <span className="date-text">{apt.date}</span>
                    </div>

                    {/* Right Side: Details */}
                    <div className="info-column">
                        <div className="info-header">
                            <div>
                                <h3 className="client-name">{apt.client}</h3>
                                <span className="event-type">{apt.type}</span>
                            </div>
                            {/* Dynamic Status Badge (Green or Orange) */}
                            <span className={`status-badge ${apt.status.toLowerCase()}`}>
                                {apt.status}
                            </span>
                        </div>

                        <div className="location-row">
                            <FaMapMarkerAlt className="location-icon" />
                            <span>{apt.location}</span>
                        </div>

                        {apt.note && (
                            <p className="note-text">{apt.note}</p>
                        )}
                    </div>
                </div>
            ))}
        </div>
      </div>
    </div>
  );
}

export default Schedule;