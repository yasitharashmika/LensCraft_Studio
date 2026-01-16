import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom'; 
import Sidebar from '../components/Sidebar';
import AvailabilityModal from '../components/AvailabilityModal'; 
import SuccessModal from '../components/SuccessModal'; 
import { createOrder, checkAvailability } from '../services/api'; 
import { 
    FaPassport, FaIdCard, FaTrash, FaCalendarCheck, FaUserTie, 
    FaImage, FaUserFriends, FaBaby, FaGraduationCap, FaHeart, FaHome, 
    FaBirthdayCake, FaFileAlt, FaMapMarkerAlt, FaCalendarPlus, FaPlusCircle,
    FaEnvelope, FaCamera, FaPrint
} from 'react-icons/fa'; 
import '../style/POS.css';

function POS() {
  const navigate = useNavigate(); 

  // --- STATE ---
  const [activeTab, setActiveTab] = useState('QuickID');
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // Client Details State
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState(''); 
  const [deliveryMethod, setDeliveryMethod] = useState('Print'); 

  // Booking & Event State
  const [showCalendar, setShowCalendar] = useState(false);
  const [eventDate, setEventDate] = useState('');
  const [eventLocation, setEventLocation] = useState(''); 
  const [selectedEventPackage, setSelectedEventPackage] = useState(null); 
  const [customEventName, setCustomEventName] = useState(''); 
  const [assignedPhotographer, setAssignedPhotographer] = useState(null); 

  // Service Options State
  const [printExtras, setPrintExtras] = useState({ frame: false, lamination: false });

  // Modal State
  const [isSuccessModalOpen, setSuccessModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  // --- SERVICE DATA ---
  const services = {
    QuickID: [
      { id: 1, name: 'Passport', category: 'QuickID', price: 15, icon: <FaPassport /> },
      { id: 2, name: 'Visa', category: 'QuickID', price: 15, icon: <FaFileAlt /> },
      { id: 3, name: 'Driving License', category: 'QuickID', price: 12, icon: <FaIdCard /> },
    ],
    Prints: [
        { id: 4, name: '4R (4x6")', category: 'Prints', price: 2, icon: <FaImage /> },
        { id: 5, name: '5R (5x7")', category: 'Prints', price: 3, icon: <FaImage /> },
        { id: 6, name: '8R (8x10")', category: 'Prints', price: 8, icon: <FaImage /> },
        { id: 7, name: '10x12"', category: 'Prints', price: 15, icon: <FaImage /> },
        { id: 8, name: '12x15"', category: 'Prints', price: 25, icon: <FaImage /> },
    ],
    Studio: [
        { id: 9, name: 'Family Portrait', category: 'Studio', price: 80, icon: <FaUserFriends /> },
        { id: 10, name: 'Baby Photoshoot', category: 'Studio', price: 100, icon: <FaBaby /> },
        { id: 11, name: 'Graduation', category: 'Studio', price: 60, icon: <FaGraduationCap /> },
    ],
    Events: [
        { id: 12, name: 'Wedding Package', category: 'Events', price: 1200, icon: <FaHeart /> },
        { id: 13, name: 'Homecoming', category: 'Events', price: 400, icon: <FaHome /> },
        { id: 14, name: 'Birthday Party', category: 'Events', price: 350, icon: <FaBirthdayCake /> },
        { id: 15, name: 'Other Event', category: 'Events', price: 500, icon: <FaCalendarPlus /> }, 
    ]
  };
  
  // --- LOGIC ---

  const addToCartDirect = (item) => {
    let finalPrice = item.price;
    let finalName = item.name;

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

    const newItem = { ...item, name: finalName, price: finalPrice, cartId: Date.now() }; 
    setCart([...cart, newItem]);
    setTotal(total + finalPrice);
  };

  const addEventToCart = () => {
    if (!selectedEventPackage) return;

    let finalName = selectedEventPackage.name;
    
    if (selectedEventPackage.name === 'Other Event' && customEventName) {
        finalName = customEventName;
    }

    // Note: We add details to the item name string for the receipt
    if (eventLocation) finalName += ` (@ ${eventLocation})`;
    if (eventDate) finalName += ` [${eventDate}]`;
    if (assignedPhotographer) finalName += ` (Photog: ${assignedPhotographer.name})`;

    const newItem = { 
        ...selectedEventPackage, 
        name: finalName,
        price: selectedEventPackage.price,
        cartId: Date.now() 
    }; 

    setCart([...cart, newItem]);
    setTotal(total + selectedEventPackage.price);
    
    // ✅ FIX: Only clear the package selection and custom name.
    // DO NOT clear Date, Location, or Photographer here, 
    // because we need them for the "Confirm Order" step.
    setSelectedEventPackage(null);
    setCustomEventName('');
  };

  const removeFromCart = (cartId, price) => {
    setCart(cart.filter((item) => item.cartId !== cartId));
    setTotal(total - price);
  };

  const handleDateSelection = async (date, photographer) => {
    const response = await checkAvailability(date);
    
    if (response && response.data === true) {
        setEventDate(date);
        setAssignedPhotographer(photographer); 
        setShowCalendar(false); 
        if (photographer) setActiveTab('Events'); 
    } else {
        alert("Sorry, that date is fully booked!");
    }
  };

  const handleConfirmOrder = async () => {
    if (!clientName || !clientPhone) {
        alert("Please enter client Name and Phone.");
        return;
    }
    if (cart.length === 0) {
        alert("Cart is empty!");
        return;
    }

    setLoading(true);

    // Prepare data payload
    const orderData = {
        clientName,
        clientPhone,
        clientEmail, 
        deliveryMethod, 
        totalAmount: total,
        // ✅ These values are now preserved correctly
        eventDate: eventDate || null,
        eventLocation: eventLocation || null,
        photographerName: assignedPhotographer ? assignedPhotographer.name : null,
        items: cart.map(item => ({
            serviceName: item.name, // The Event Name is saved here (e.g. "Wedding Package...")
            category: item.category || activeTab,
            price: item.price
        }))
    };

    try {
        const response = await createOrder(orderData);
        if (response && response.responseCode === 'CREATED') {
            
            setSuccessMessage("Order #" + response.data.id + " placed successfully!");
            setSuccessModalOpen(true);

            // ✅ FIX: Clear EVERYTHING here after successful order
            setCart([]);
            setTotal(0);
            setClientName('');
            setClientPhone('');
            setClientEmail('');
            setEventDate('');
            setEventLocation('');
            setAssignedPhotographer(null);

        } else {
            alert("Failed to place order.");
        }
    } catch (error) {
        console.error("Order Error:", error);
        alert("Error creating order.");
    } finally {
        setLoading(false);
    }
  };

  const isEventMode = activeTab === 'Events';

  return (
    <div className="dashboard-container">
      <Sidebar role="Cashier" onLogout={handleLogout} /> 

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
            
            <div className="pos-left">
                <div className="pos-tabs">
                    {Object.keys(services).map((tab) => (
                        <button 
                            key={tab} 
                            className={`tab-btn ${activeTab === tab ? 'active' : ''}`} 
                            onClick={() => { setActiveTab(tab); setSelectedEventPackage(null); }}
                        >
                            {tab === 'Events' ? 'Event Packages' : (tab === 'Studio' ? 'Studio Shoots' : tab)}
                        </button>
                    ))}
                </div>
                
                <h3 className="section-title">
                    {activeTab === 'Events' ? 'Select an Event Package' : 'Select Service'}
                </h3>

                <div className="service-grid">
                    {services[activeTab] ? (
                        services[activeTab].map((service) => {
                            const isSelected = selectedEventPackage?.id === service.id;
                            
                            // Dynamic Price Display
                            let displayPrice = service.price;
                            if (activeTab === 'Prints') {
                                if (printExtras.frame) displayPrice += 5;
                                if (printExtras.lamination) displayPrice += 3;
                            }

                            return (
                                <div 
                                    key={service.id} 
                                    className={`service-card ${isSelected ? 'selected-card' : ''}`} 
                                    onClick={() => {
                                        if (activeTab === 'Events') {
                                            setSelectedEventPackage(service); 
                                        } else {
                                            addToCartDirect(service); 
                                        }
                                    }}
                                >
                                    <div className="service-icon">{service.icon}</div>
                                    <h3>{service.name}</h3>
                                    <p className="price">${displayPrice}</p> 
                                </div>
                            );
                        })
                    ) : ( <p style={{color: '#64748B'}}>No services available.</p> )}
                </div>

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
            </div>

            <div className="pos-right">
                
                <div className="card client-form">
                    <h3>Client Details</h3>
                    <input 
                        type="text" 
                        placeholder="Client Name" 
                        value={clientName} 
                        onChange={(e) => setClientName(e.target.value)} 
                    />
                    <input 
                        type="text" 
                        placeholder="Phone Number" 
                        value={clientPhone} 
                        onChange={(e) => setClientPhone(e.target.value)} 
                    />
                    
                    <div style={{position: 'relative', marginTop: '10px'}}>
                        <FaEnvelope style={{position: 'absolute', top: '12px', left: '10px', color: '#94a3b8'}} />
                        <input 
                            type="email" 
                            placeholder="Email Address (for Digital delivery)" 
                            value={clientEmail} 
                            onChange={(e) => setClientEmail(e.target.value)} 
                            style={{paddingLeft: '35px'}}
                        />
                    </div>

                    <div style={{marginTop: '15px'}}>
                        <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'8px'}}>Delivery Method</label>
                        <div className="delivery-toggle" style={{display:'flex', gap:'10px'}}>
                            <button 
                                className={`toggle-option ${deliveryMethod === 'Digital' ? 'selected' : ''}`}
                                onClick={() => setDeliveryMethod('Digital')}
                                style={{
                                    flex:1, padding:'8px', borderRadius:'6px', border:'1px solid #334155', 
                                    background: deliveryMethod === 'Digital' ? '#06B6D4' : 'transparent',
                                    color: deliveryMethod === 'Digital' ? 'white' : '#94a3b8', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'5px'
                                }}
                            >
                                <FaCamera /> Digital Only
                            </button>
                            <button 
                                className={`toggle-option ${deliveryMethod === 'Print' ? 'selected' : ''}`}
                                onClick={() => setDeliveryMethod('Print')}
                                style={{
                                    flex:1, padding:'8px', borderRadius:'6px', border:'1px solid #334155', 
                                    background: deliveryMethod === 'Print' ? '#06B6D4' : 'transparent',
                                    color: deliveryMethod === 'Print' ? 'white' : '#94a3b8', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'5px'
                                }}
                            >
                                <FaPrint /> Print Only
                            </button>
                            <button 
                                className={`toggle-option ${deliveryMethod === 'Both' ? 'selected' : ''}`}
                                onClick={() => setDeliveryMethod('Both')}
                                style={{
                                    flex:1, padding:'8px', borderRadius:'6px', border:'1px solid #334155', 
                                    background: deliveryMethod === 'Both' ? '#06B6D4' : 'transparent',
                                    color: deliveryMethod === 'Both' ? 'white' : '#94a3b8', cursor:'pointer'
                                }}
                            >
                                Both
                            </button>
                        </div>
                    </div>
                    
                    {activeTab === 'Events' && (
                        <div className="event-fields-group" style={{marginTop: '20px', borderTop: '1px solid #334155', paddingTop: '15px'}}>
                            <h4 style={{margin: '0 0 15px 0', fontSize: '15px', color: '#3B82F6', display: 'flex', justifyContent: 'space-between'}}>
                                Event Booking
                                {selectedEventPackage && <span style={{color: 'white', fontWeight: 'normal'}}>: {selectedEventPackage.name}</span>}
                            </h4>

                            {!selectedEventPackage ? (
                                <p style={{fontSize: '13px', color: '#64748B', fontStyle: 'italic'}}>
                                    &larr; Please select a package from the left to configure details.
                                </p>
                            ) : (
                                <>
                                    {selectedEventPackage.name === 'Other Event' && (
                                        <div style={{marginBottom: '12px'}}>
                                            <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>
                                                Enter Event Name
                                            </label>
                                            <input 
                                                type="text" 
                                                placeholder="Ex: Charity Gala" 
                                                value={customEventName}
                                                onChange={(e) => setCustomEventName(e.target.value)}
                                                autoFocus
                                            />
                                        </div>
                                    )}

                                    <div style={{marginBottom: '12px'}}>
                                        <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>Booking Date</label>
                                        <input type="date" value={eventDate} onChange={(e) => setEventDate(e.target.value)} style={{colorScheme: 'dark'}} />
                                    </div>

                                    <div style={{marginBottom: '12px'}}>
                                        <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>Location</label>
                                        <input type="text" placeholder="Venue" value={eventLocation} onChange={(e) => setEventLocation(e.target.value)} />
                                    </div>

                                    <div style={{marginBottom: '15px'}}>
                                        <label style={{fontSize:'12px', color:'#94a3b8', display:'block', marginBottom:'5px'}}>Photographer</label>
                                        <div style={{
                                            background: '#0F172A', padding: '10px', borderRadius: '6px', border: '1px solid #334155',
                                            display: 'flex', alignItems: 'center', gap: '10px', color: assignedPhotographer ? 'white' : '#64748B'
                                        }}>
                                            <FaUserTie style={{color: '#06B6D4'}}/>
                                            {assignedPhotographer ? assignedPhotographer.name : 'None selected'}
                                        </div>
                                    </div>

                                    <button 
                                        className="btn-primary" 
                                        style={{width: '100%', padding: '10px', marginTop:'10px'}}
                                        onClick={addEventToCart}
                                    >
                                        <FaPlusCircle /> Add Event to Order
                                    </button>
                                </>
                            )}
                        </div>
                    )}
                </div>

                <div className="card order-summary">
                    <h3>Order Summary</h3>
                    <div className="cart-items">
                        {cart.length === 0 ? <p className="empty-cart-text">No items in cart</p> : cart.map((item) => (
                            <div key={item.cartId} className="cart-item">
                                <span>{item.name}</span>
                                <div className="cart-price-action">
                                    <span>${item.price}</span>
                                    <button onClick={() => removeFromCart(item.cartId, item.price)} className="delete-btn"><FaTrash /></button>
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="cart-footer">
                        <div className="total-row"><span>Total</span><span className="total-amount">${total.toFixed(2)}</span></div>
                        <button 
                            className="btn-primary confirm-btn" 
                            onClick={handleConfirmOrder}
                            disabled={loading}
                        >
                            {loading ? 'Processing...' : 'Confirm & Print Invoice'}
                        </button>
                    </div>
                </div>
            </div>
        </div>

        {showCalendar && (
            <AvailabilityModal onClose={() => setShowCalendar(false)} onSelectDate={handleDateSelection} isEventBooking={isEventMode} />
        )}

        {/* ✅ Success Modal Component */}
        <SuccessModal
            isOpen={isSuccessModalOpen}
            onClose={() => setSuccessModalOpen(false)}
            title="Order Created!"
            message={successMessage}
        />
      </div>
    </div>
  );
}

export default POS;