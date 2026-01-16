import React, { useState } from 'react';
import { useUpload } from '../context/UploadContext';
import { FaCheckCircle, FaTimesCircle, FaCloudUploadAlt, FaChevronDown, FaChevronUp, FaTimes, FaTrash } from 'react-icons/fa';
import '../style/UploadWidget.css';

function UploadWidget() {
    const { fileQueue, summary, showWidget, closeWidget, clearCompleted } = useUpload();
    const [minimized, setMinimized] = useState(false);

    if (!showWidget || fileQueue.length === 0) return null;

    // Filter to show active/recent files (optional: keep list clean)
    // For now, showing all sorted by status (errors first, then uploading)
    const visibleFiles = [...fileQueue].reverse(); // Show newest first

    return (
        <div className={`upload-widget ${minimized ? 'minimized' : ''}`}>
            {/* Header */}
            <div className="widget-header">
                <div className="widget-title-group">
                    <span className="widget-title">
                        {summary.uploading > 0 ? `Uploading ${summary.uploading} items...` : 'Uploads Finished'}
                    </span>
                    <span className="widget-subtitle">
                        {summary.completed} / {summary.total} done ({summary.pending} pending)
                    </span>
                </div>
                <div className="widget-controls">
                    <button onClick={() => setMinimized(!minimized)}>
                        {minimized ? <FaChevronUp /> : <FaChevronDown />}
                    </button>
                    {summary.uploading === 0 && (
                        <button onClick={clearCompleted} title="Clear Completed"><FaTrash /></button>
                    )}
                    <button onClick={closeWidget}><FaTimes /></button>
                </div>
            </div>

            {/* List of Files */}
            {!minimized && (
                <div className="widget-body">
                    {visibleFiles.map(item => (
                        <div key={item.id} className="file-row">
                            <div className="file-icon">
                                {item.status === 'uploading' && <FaCloudUploadAlt className="icon-spin" />}
                                {item.status === 'pending' && <span className="icon-pending">...</span>}
                                {item.status === 'success' && <FaCheckCircle className="icon-success" />}
                                {item.status === 'error' && <FaTimesCircle className="icon-error" />}
                            </div>
                            
                            <div className="file-details">
                                <div className="file-name">{item.file.name}</div>
                                <div className="file-progress-bg">
                                    <div 
                                        className={`file-progress-fill ${item.status}`} 
                                        style={{ width: `${item.progress}%` }}
                                    ></div>
                                </div>
                            </div>
                            
                            <div className="file-percent">{item.progress}%</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default UploadWidget;