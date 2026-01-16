import React from 'react';
import { FaExclamationTriangle, FaTimes } from 'react-icons/fa';
import '../style/DeleteModal.css';

function DeleteModal({ isOpen, onClose, onConfirm, title, message, isDeleting }) {
    if (!isOpen) return null;

    return (
        <div className="modal-overlay">
            <div className="modal-container">
                <button className="modal-close-btn" onClick={onClose}>
                    <FaTimes />
                </button>
                
                <div className="modal-content">
                    <div className="warning-icon-wrapper">
                        <FaExclamationTriangle />
                    </div>
                    
                    <h3>{title}</h3>
                    <p>{message}</p>

                    <div className="modal-actions">
                        <button className="btn-cancel" onClick={onClose} disabled={isDeleting}>
                            Cancel
                        </button>
                        <button className="btn-delete" onClick={onConfirm} disabled={isDeleting}>
                            {isDeleting ? 'Deleting...' : 'Yes, Delete'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DeleteModal;