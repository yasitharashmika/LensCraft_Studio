import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import AvailabilityModal from '../components/AvailabilityModal'; 
import { 
    FaPassport, FaIdCard, FaCar, FaTrash, FaCalendarCheck, FaUserTie, 
    FaImage, FaUserFriends, FaBaby, FaGraduationCap, FaHeart, FaHome, FaBirthdayCake, FaFileAlt, FaMapMarkerAlt 
} from 'react-icons/fa'; 
import '../style/POS.css';

function POS() {
  // --- STATE ---
  const [activeTab, setActiveTab] = useState('QuickID');
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  // Booking State
  const [showCalendar, setShowCalendar] = useState(false);
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState(''); 
  const [assignedPhotographer, setAssignedPhotographer] = useState(null); 

  // Service Options State
  const [printExtras, setPrintExtras] = useState({ frame: false, lamination: false });

  // --- SERVICE DATA (Matched to your images) ---
  const services = {
    QuickID: [
      { id: 1, name: 'Passport', price: 15, icon: <FaPassport /> },
      { id: 2, name: 'Visa', price: 15, icon: <FaFileAlt /> },
      { id: 3, name: 'Driving License', price: 12, icon: <FaIdCard /> },
    ],
    Prints: [
        { id: 4, name: '4R (4x6")', price: 2, icon: <FaImage /> },
        { id: 5, name: '5R (5x7")', price: 3, icon: <FaImage /> },
        { id: 6, name: '8R (8x10")', price: 8, icon: <FaImage /> },
        { id: 7, name: '10x12"', price: 15, icon: <FaImage /> },
        { id: 8, name: '12x15"', price: 25, icon: <FaImage /> },
    ],
    Studio: [
        { id: 9, name: 'Family Portrait', price: 80, unit: '/hr', icon: <FaUserFriends /> },
        { id: 10, name: 'Baby Photoshoot', price: 100, unit: '/hr', icon: <FaBaby /> },
        { id: 11, name: 'Graduation', price: 60, unit: '/hr', icon: <FaGraduationCap /> },
    ],
    Events: [
        { id: 12, name: 'Wedding Package', price: 1200, icon: <FaHeart /> },
        { id: 13, name: 'Homecoming', price: 400, icon: <FaHome /> },
        { id: 14, name: 'Birthday Party', price: 350, icon: <FaBirthdayCake /> },
    ]
  };
  
  // --- LOGIC ---

  const addToCart = (item) => {
    let finalPrice = item.price;
    let finalName = item.name;

    // Logic for Prints Extras
    if (activeTab === 'Prints') {
        if (printExtras.frame) {
            finalPrice += 5;
            finalName += ' + Frame';
        }
        if (printExtras.lamination) {
            finalPrice += 3;
            finalName += ' + Lamination';
        }
    }

    // Logic for Events (Append Location)
    if (activeTab === 'Events' && eventLocation) {
        finalName += ` (Loc: ${eventLocation})`;
    }

    const newItem = { 
        ...item, 
        name: finalName,
        price: finalPrice,
        cartId: Date.now() 
    }; 

    setCart([...cart, newItem]);
    setTotal(total + finalPrice);
  };

  const removeFromCart = (cartId, price) => {
    setCart(cart.filter((item) => item.cartId !== cartId));
    setTotal(total - price);
  };

  const handleDateSelection = (date, photographer) => {
    setEventDate(date);
    setAssignedPhotographer(photographer); 
    setShowCalendar(false); 
    if (photographer) setActiveTab('Events'); 
  };

  const isEventMode = activeTab === 'Events';

  return (
    <div className="dashboard-container">
      <Sidebar role="Cashier" /> 

      <div className="main-content">
        <header className="dashboard-header" style={{display:'flex', justifyContent:'space-between', alignItems:'center'}}>
            <div>
                <h1>Point of Sale</h1>
                <p>Create new orders</p>
            </div>
            <button className="btn-primary" onClick={() => setShowCalendar(true)} style={{display:'flex', alignItems:'center', gap:'8px'}}>
                <FaCalendarCheck /> Check Availability
            </button>
        </header>

        <div className="pos-layout">
            
            {/* --- LEFT SIDE: SERVICES --- */}
            <div className="pos-left">
                {/* Tabs */}
                <div className="pos-tabs">
                    {Object.keys(services).map((tab) => (
                        <button 
                            key={tab} 
                            className={`tab-btn ${activeTab === tab ? 'active' : ''}`} 
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab === 'Events' ? 'Event Packages' : (tab === 'Studio' ? 'Studio Shoots' : tab)}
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
                                <p className="price">
                                    ${service.price}
                                    {service.unit && <span style={{fontSize:'12px', color:'#94a3b8'}}>{service.unit}</span>}
                                </p>
                            </div>
                        ))
                    ) : ( <p style={{color: '#64748B'}}>No services available.</p> )}
                </div>

                {/* --- BOTTOM CONTROLS --- */}
                
                {/* Prints Extras */}
                {activeTab === 'Prints' && (
                    <div className="extras-panel">
                        <label className="checkbox-container">
                            <input 
                                type="checkbox" 
                                checked={printExtras.frame} 
                                onChange={(e) => setPrintExtras({...printExtras, frame: e.target.checked})}
                            />
                            Add Frame (+$5)
                        </label>
                        <label className="checkbox-container">
                            <input 
                                type="checkbox" 
                                checked={printExtras.lamination} 
                                onChange={(e) => setPrintExtras({...printExtras, lamination: e.target.checked})}
                            />
                            Add Lamination (+$3)
                        </label>
                    </div>
                )}

                {/* Studio Hours Input (Only if activeTab is Studio) */}
                {activeTab === 'Studio' && (
                    <div className="extras-panel">
                        <label style={{display:'block', marginBottom:'8px', color:'#cbd5e1', fontSize:'14px'}}>Hours</label>
                        <input 
                            type="number" 
                            defaultValue={1}
                            className="qty-input"
                        />
                    </div>
                )}

            </div>

            {/* --- RIGHT SIDE: CART --- */}
            <div className="pos-right">
                
                <div className="card client-form">
                    <h3>Client & Event Details</h3>
                    <input type="text" placeholder="Client Name" />
                    <input type="text" placeholder="Phone Number" />
                    
                    <div style={{marginTop: '10px'}}>
                        <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>Booking Date</label>
                        <input 
                            type="date" 
                            value={eventDate} 
                            onChange={(e) => setEventDate(e.target.value)} 
                            style={{colorScheme: 'dark'}} 
                        />
                    </div>

                    {/* ONLY SHOW PHOTOGRAPHER & LOCATION IF ON EVENTS TAB */}
                    {activeTab === 'Events' && (
                        <>
                            <div style={{marginTop: '10px'}}>
                                <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>
                                    Event Location
                                </label>
                                <div style={{position: 'relative'}}>
                                    <FaMapMarkerAlt style={{position: 'absolute', top: '12px', left: '10px', color: '#94a3b8'}} />
                                    <input 
                                        type="text" 
                                        placeholder="Enter venue location" 
                                        value={eventLocation}
                                        onChange={(e) => setEventLocation(e.target.value)}
                                        style={{paddingLeft: '35px'}}
                                    />
                                </div>
                            </div>

                            <div style={{marginTop: '10px'}}>
                                <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>Assigned Photographer</label>
                                <div style={{
                                    background: '#0F172A', 
                                    padding: '10px', 
                                    borderRadius: '6px', 
                                    border: '1px solid #334155',
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: '10px',
                                    color: assignedPhotographer ? 'white' : '#64748B'
                                }}>
                                    <FaUserTie style={{color: '#06B6D4'}}/>
                                    {assignedPhotographer ? assignedPhotographer.name : 'Not selected'}
                                </div>
                            </div>
                        </>
                    )}
                </div>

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
                        <button className="btn-primary confirm-btn">Confirm & Print Invoice</button>
                    </div>
                </div>
            </div>
        </div>

        {/* Modal Logic */}
        {showCalendar && (
            <AvailabilityModal 
                onClose={() => setShowCalendar(false)} 
                onSelectDate={handleDateSelection}
                isEventBooking={isEventMode} 
            />
        )}
      </div>
    </div>
  );
}

export default POS;