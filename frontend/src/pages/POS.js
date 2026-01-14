import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import AvailabilityModal from '../components/AvailabilityModal'; // 1. Import Modal
import { FaPassport, FaIdCard, FaCar, FaTrash, FaCalendarCheck } from 'react-icons/fa'; // Added FaCalendarCheck
import '../style/POS.css';

function POS() {
  const [activeTab, setActiveTab] = useState('QuickID');
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  // 2. New State for Calendar Modal & Event Date
  const [showCalendar, setShowCalendar] = useState(false);
  const [eventDate, setEventDate] = useState('');

  // 3. Data for different services
  const services = {
    QuickID: [
      { id: 1, name: 'Passport Photo', price: 15, icon: <FaPassport /> },
      { id: 2, name: 'Visa Photo', price: 15, icon: <FaIdCard /> },
      { id: 3, name: 'Driving License', price: 12, icon: <FaCar /> },
    ],
    Prints: [
        { id: 4, name: '4R Print', price: 5, icon: '🖼️' },
        { id: 5, name: '10x12 Frame', price: 25, icon: '🖼️' },
    ],
    Studio: [
        { id: 6, name: 'Family Portrait', price: 100, icon: '👨‍👩‍👧' },
        { id: 7, name: 'Graduation Shoot', price: 150, icon: '🎓' },
    ],
    Events: [
        { id: 8, name: 'Wedding Package', price: 2500, icon: '💍' },
        { id: 9, name: 'Birthday Coverage', price: 500, icon: '🎂' },
    ]
  };

  // 4. Add Item to Cart
  const addToCart = (item) => {
    const newItem = { ...item, cartId: Date.now() }; 
    setCart([...cart, newItem]);
    setTotal(total + item.price);
  };

  // 5. Remove Item
  const removeFromCart = (cartId, price) => {
    setCart(cart.filter((item) => item.cartId !== cartId));
    setTotal(total - price);
  };

  // 6. Handler: When date is picked from Modal
  const handleDateSelection = (date) => {
    setEventDate(date); // Fill the input
    setShowCalendar(false); // Close modal
    
    // Optional: Switch to Events tab automatically since they likely want to book an event
    setActiveTab('Events'); 
  };

  return (
    <div className="dashboard-container">
      <Sidebar role="Cashier" /> 

      <div className="main-content">
        <header className="dashboard-header" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
                <h1>Point of Sale</h1>
                <p>Create new orders</p>
            </div>

            {/* 7. NEW: Check Availability Button */}
            <button 
                className="btn-primary" 
                onClick={() => setShowCalendar(true)}
                style={{display:'flex', alignItems:'center', gap:'8px'}}
            >
                <FaCalendarCheck /> Check Availability
            </button>
        </header>

        <div className="pos-layout">
            
            {/* LEFT SIDE: Service Selection */}
            <div className="pos-left">
                {/* Tabs */}
                <div className="pos-tabs">
                    {['QuickID', 'Prints', 'Studio', 'Events'].map((tab) => (
                        <button 
                            key={tab}
                            className={`tab-btn ${activeTab === tab ? 'active' : ''}`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Service Grid */}
                <div className="service-grid">
                    {services[activeTab] ? (
                        services[activeTab].map((service) => (
                            <div key={service.id} className="service-card" onClick={() => addToCart(service)}>
                                <div className="service-icon">{service.icon}</div>
                                <h3>{service.name}</h3>
                                <p className="price">${service.price}</p>
                            </div>
                        ))
                    ) : (
                        <p style={{color: '#64748B'}}>No services available.</p>
                    )}
                </div>
            </div>

            {/* RIGHT SIDE: Cart & Billing */}
            <div className="pos-right">
                
                {/* Client Form */}
                <div className="card client-form">
                    <h3>Client & Event Details</h3>
                    <input type="text" placeholder="Client Name" />
                    <input type="text" placeholder="Phone Number" />
                    
                    {/* 8. Date Input (Populated by Modal) */}
                    <div style={{marginTop: '10px'}}>
                        <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>
                            Event Date
                        </label>
                        <input 
                            type="date" 
                            value={eventDate} 
                            onChange={(e) => setEventDate(e.target.value)}
                            style={{colorScheme: 'dark'}} 
                        />
                    </div>
                </div>

                {/* Order Summary */}
                <div className="card order-summary">
                    <h3>Order Summary</h3>
                    
                    <div className="cart-items">
                        {cart.length === 0 ? (
                            <p className="empty-cart-text">No items in cart</p>
                        ) : (
                            cart.map((item) => (
                                <div key={item.cartId} className="cart-item">
                                    <span>{item.name}</span>
                                    <div className="cart-price-action">
                                        <span>${item.price}</span>
                                        <button onClick={() => removeFromCart(item.cartId, item.price)} className="delete-btn">
                                            <FaTrash />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <div className="cart-footer">
                        <div className="total-row">
                            <span>Total</span>
                            <span className="total-amount">${total.toFixed(2)}</span>
                        </div>
                        <button className="btn-primary confirm-btn">
                            Confirm & Print Invoice
                        </button>
                    </div>
                </div>
            </div>

        </div>

        {/* 9. Render Modal if Open */}
        {showCalendar && (
            <AvailabilityModal 
                onClose={() => setShowCalendar(false)} 
                onSelectDate={handleDateSelection}
            />
        )}

      </div>
    </div>
  );
}

export default POS;