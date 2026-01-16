import React from 'react';
import { FaCheckCircle, FaTimes } from 'react-icons/fa';
import '../style/SuccessModal.css';

function SuccessModal({ isOpen, onClose, title, message }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-container success-modal">
                <button className="modal-close-btn" onClick={onClose}>
                    <FaTimes />
                </button>
                
                <div className="modal-content">
                    <div className="success-icon-wrapper">
                        <FaCheckCircle />
                    </div>
                    
                    <h3>{title}</h3>
                    <p>{message}</p>

                    <button className="btn-success-close" onClick={onClose}>
                        Continue
                    </button>
                </div>
            </div>
        </div>
    );
}

export default SuccessModal;