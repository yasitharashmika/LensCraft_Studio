import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { 
    FaArrowRight, FaCheck, FaCloudUploadAlt, FaSpinner, FaTimes, 
    FaUser, FaFolderOpen, FaCalendarAlt, FaCamera 
} from 'react-icons/fa';
import { getAllInvoices, updateOrderStatus } from '../services/api'; 
import { useUpload } from '../context/UploadContext'; 
import '../style/Tasks.css';

function Tasks() {
  const navigate = useNavigate();
  // ✅ Correctly extracts startBatchUpload
  const { startBatchUpload } = useUpload(); 
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('queue');
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });
  
  // ✅ Customer Details Modal State
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const handleLogout = () => { localStorage.removeItem('user'); navigate('/'); };

  useEffect(() => { fetchTasks(); }, []);

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => { setNotification({ show: false, message: '', type: '' }); }, 5000);
  };

  const fetchTasks = async () => {
    try {
      const response = await getAllInvoices(); 
      if (response && response.data) setTasks(response.data);
    } catch (error) { console.error(error); } 
    finally { setLoading(false); }
  };

  // ✅ Handle Upload & Refresh List
  const handleFileUpload = (id, fileList) => {
      if (!fileList || fileList.length === 0) return;
      
      // Call context function to start upload
      startBatchUpload(id, fileList, () => {
          showNotification("Upload Complete! Moving card...", "success");
          fetchTasks(); // ✅ REFRESH LIST
      });
      
      showNotification(`${fileList.length} files queued...`, "success");
  };

  const moveTask = async (id, newStatus) => {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
      try { await updateOrderStatus(id, newStatus); } catch (e) { fetchTasks(); }
  };

  // ✅ SORTING & FILTERING LOGIC
  
  // 1. Queue: 
  // - Events: Show ONLY if status is 'Completed' (meaning photographer finished).
  // - Non-Events (Prints, etc.): Show if 'Pending' or 'Confirmed'.
  const queueTasks = tasks
    .filter(t => {
        // Exclude items already in progress or finished
        if (['Editing', 'Uploaded', 'Cancelled'].includes(t.status)) return false;

        // Check if order contains an Event service
        const isEvent = t.items && t.items.some(item => item.category === 'Events');

        if (isEvent) {
            // ✅ Only show Events here if Photographer marked them as "Completed"
            return t.status === 'Completed'; 
        }
        
        // Show other types (Prints, QuickID) immediately
        return true; 
    })
    .sort((a, b) => b.id - a.id); // Sort by ID Descending

  // 2. Progress: Sort by ID Descending
  const progressTasks = tasks
    .filter(t => t.status === 'Editing')
    .sort((a, b) => b.id - a.id);

  // 3. Uploaded: Sort by Upload Date Descending
  const uploadedTasks = tasks
    .filter(t => t.status === 'Uploaded')
    .sort((a, b) => {
        const dateA = new Date(a.uploadedAt || 0);
        const dateB = new Date(b.uploadedAt || 0);
        return dateB - dateA;
    });

  return (
    <div className="dashboard-container">
      <Sidebar role="Editor" onLogout={handleLogout} />
      <div className="main-content">
        <header className="dashboard-header">
            <div><h1>Editor Workstation</h1><p>Manage editing and uploads</p></div>
        </header>

        <div className="tabs-container">
            <button className={`tab-btn ${activeTab === 'queue' ? 'active' : ''}`} onClick={() => setActiveTab('queue')}>Job Queue <span className="tab-count">{queueTasks.length}</span></button>
            <button className={`tab-btn ${activeTab === 'progress' ? 'active' : ''}`} onClick={() => setActiveTab('progress')}>In Progress <span className="tab-count">{progressTasks.length}</span></button>
            <button className={`tab-btn ${activeTab === 'uploaded' ? 'active' : ''}`} onClick={() => setActiveTab('uploaded')}>Uploaded <span className="tab-count">{uploadedTasks.length}</span></button>
        </div>

        {notification.show && (
            <div className={`notification-banner ${notification.type}`}>
                <span>{notification.message}</span>
                <button onClick={() => setNotification({ show: false })}><FaTimes /></button>
            </div>
        )}

        {/* ✅ CUSTOMER MODAL */}
        {selectedCustomer && (
            <div className="modal-overlay" onClick={() => setSelectedCustomer(null)}>
                <div className="modal-content" onClick={e => e.stopPropagation()}>
                    <h3>Customer Details</h3>
                    <div className="detail-row"><strong>Name:</strong> {selectedCustomer.clientName}</div>
                    <div className="detail-row"><strong>Phone:</strong> {selectedCustomer.clientPhone}</div>
                    <div className="detail-row"><strong>Email:</strong> {selectedCustomer.clientEmail}</div>
                    <div className="detail-row"><strong>Event:</strong> {selectedCustomer.eventLocation}</div>
                    <button className="btn-close-modal" onClick={() => setSelectedCustomer(null)}>Close</button>
                </div>
            </div>
        )}

        <div className="tasks-grid">
            {loading && <p className="loading-text">Loading...</p>}

            {activeTab === 'queue' && queueTasks.map(task => (
                <TaskCard 
                    key={task.id} task={task} 
                    canMove={true} 
                    onNext={() => moveTask(task.id, 'Editing')} 
                    onShowCustomer={() => setSelectedCustomer(task)}
                />
            ))}
            
            {activeTab === 'progress' && progressTasks.map(task => (
                <TaskCard 
                    key={task.id} task={task} showUpload={true} 
                    onUpload={(files) => handleFileUpload(task.id, files)}
                    onShowCustomer={() => setSelectedCustomer(task)}
                />
            ))}

            {activeTab === 'uploaded' && uploadedTasks.map(task => (
                <TaskCard 
                    key={task.id} task={task} isUploaded={true} 
                    onShowCustomer={() => setSelectedCustomer(task)}
                />
            ))}

            {!loading && activeTab === 'queue' && queueTasks.length === 0 && <p className="empty-msg">No jobs in queue.</p>}
            {!loading && activeTab === 'progress' && progressTasks.length === 0 && <p className="empty-msg">Nothing in progress.</p>}
            {!loading && activeTab === 'uploaded' && uploadedTasks.length === 0 && <p className="empty-msg">No uploads yet.</p>}
        </div>
      </div>
    </div>
  );
}

// ✅ UPDATED CARD COMPONENT
function TaskCard({ task, onNext, isUploaded, canMove, showUpload, onUpload, onShowCustomer }) {
    const [selectedFiles, setSelectedFiles] = useState(null);

    // Format Date helper
    const formatDate = (dateString) => {
        if (!dateString) return "N/A";
        return new Date(dateString).toLocaleDateString();
    };

    return (
        <div className="task-card">
            <div className="card-top">
                <div>
                    <span className="order-id">#{task.id}</span>
                    <h4 className="task-client">{task.clientName || task.client}</h4>
                </div>
                <div style={{display:'flex', gap:'5px'}}>
                    {!isUploaded && <span className="status-pill-small">{task.status}</span>}
                    <span className={`priority-pill ${task.priority ? task.priority.toLowerCase() : 'medium'}`}>{task.priority || 'Medium'}</span>
                </div>
            </div>
            
            <span className="task-event">{task.event || (task.items && task.items[0]?.serviceName)}</span>
            
            {/* ✅ UPLOAD INFO (Visible only when uploaded) */}
            {isUploaded && (
                <div className="uploaded-info">
                    <div className="info-row"><FaCalendarAlt /> <span>Up: {formatDate(task.uploadedAt)}</span></div>
                    <div className="info-row"><FaCamera /> <span>Count: {task.photoCount || 0}</span></div>
                </div>
            )}

            {showUpload && (
                <div className="upload-section" style={{marginBottom:'10px', padding:'10px', background:'#334155', borderRadius:'6px'}}>
                    <input type="file" multiple accept="image/*" onChange={(e) => setSelectedFiles(e.target.files)} style={{color:'white', fontSize:'12px', width:'100%', marginBottom:'8px'}} />
                    <button className="btn-upload-action" onClick={() => onUpload(selectedFiles)} disabled={!selectedFiles || selectedFiles.length === 0} style={{width:'100%', padding:'6px', background:'#3B82F6', color:'white', border:'none', borderRadius:'4px', cursor:'pointer'}}>
                        <FaCloudUploadAlt /> Upload {selectedFiles ? selectedFiles.length : 0} Files
                    </button>
                </div>
            )}

            <div className="task-footer">
                <span className="task-date">{formatDate(task.eventDate || task.orderDate)}</span>
                
                <div className="action-buttons" style={{display:'flex', gap:'8px'}}>
                    <button className="icon-btn" onClick={onShowCustomer} title="View Details"><FaUser /></button>

                    {/* ✅ DRIVE LINK BUTTON */}
                    {isUploaded && task.driveFolderId && (
                        <a href={`https://drive.google.com/drive/folders/${task.driveFolderId}`} target="_blank" rel="noreferrer" className="icon-btn drive-btn" title="Open Drive"><FaFolderOpen /></a>
                    )}

                    {!isUploaded && !showUpload && canMove && (
                        <button className="move-btn" onClick={onNext} title="Start Editing"><FaArrowRight /></button>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Tasks;