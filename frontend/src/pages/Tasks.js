import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { FaArrowRight, FaCheck, FaCloudUploadAlt, FaSpinner, FaClock, FaTimes } from 'react-icons/fa';
import { getAllInvoices, updateOrderStatus, uploadTaskFile } from '../services/api'; 
import '../style/Tasks.css';

function Tasks() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // ✅ NEW: Notification State
  const [notification, setNotification] = useState({ show: false, message: '', type: '' });

  const handleLogout = () => {
    localStorage.removeItem('user');
    navigate('/');
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  // ✅ Helper to Show Notification
  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    // Hide after 4 seconds
    setTimeout(() => {
      setNotification({ show: false, message: '', type: '' });
    }, 4000);
  };

  const fetchTasks = async () => {
    try {
      const response = await getAllInvoices(); 
      if (response && response.data) {
        const mappedTasks = response.data.map(order => ({
            id: order.id,
            client: order.clientName,
            event: order.items && order.items.length > 0 ? order.items[0].serviceName : 'General Order',
            date: order.eventDate || order.orderDate,
            priority: order.priority || 'Medium', 
            status: order.status || 'Pending'
        }));
        setTasks(mappedTasks);
      }
    } catch (error) {
      console.error("Failed to load tasks", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ UPDATED: Handle File Upload with Notification
  const handleFileUpload = async (id, file) => {
      if (!file) return;
      
      // Show loading spinner on card
      setTasks(prev => prev.map(t => t.id === id ? { ...t, isUploading: true } : t));

      try {
          await uploadTaskFile(id, file); 
          
          // ✅ SHOW SUCCESS MESSAGE
          showNotification("File Uploaded Successfully! Sending to Drive...", "success");

          // Refresh list to move card
          fetchTasks(); 
      } catch (error) {
          console.error(error);
          showNotification("Upload Failed! Check connection.", "error");
          setTasks(prev => prev.map(t => t.id === id ? { ...t, isUploading: false } : t));
      }
  };

  const moveTask = async (id, newStatus) => {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
      try {
          await updateOrderStatus(id, newStatus); 
      } catch (error) {
          showNotification("Failed to move task.", "error");
          fetchTasks(); 
      }
  };

  // --- FILTERS ---
  const queueTasks = tasks.filter(t => !['Editing', 'Uploaded', 'Cancelled'].includes(t.status));
  const progressTasks = tasks.filter(t => t.status === 'Editing');
  const uploadedTasks = tasks.filter(t => t.status === 'Uploaded');

  return (
    <div className="dashboard-container">
      <Sidebar role="Editor" onLogout={handleLogout} />

      <div className="main-content">
        <header className="dashboard-header">
            <div>
                <h1>Editor Workstation</h1>
                <p>Manage editing and uploads</p>
            </div>
        </header>

        {/* ✅ NOTIFICATION BANNER */}
        {notification.show && (
            <div className={`notification-banner ${notification.type}`}>
                <span>{notification.message}</span>
                <button onClick={() => setNotification({ show: false })}><FaTimes /></button>
            </div>
        )}

        <div className="kanban-board">
            
            {/* COLUMN 1: QUEUE */}
            <div className="kanban-column">
                <div className="column-header">
                    <h3>To Do (Queue)</h3>
                    <span className="count-badge count-orange">{queueTasks.length}</span>
                </div>
                <div className="task-list">
                    {loading ? <p className="loading-text">Loading...</p> : (
                        queueTasks.map(task => (
                            <TaskCard 
                                key={task.id} 
                                task={task} 
                                canMove={true} 
                                onNext={() => moveTask(task.id, 'Editing')} 
                                actionLabel="Start Editing"
                            />
                        ))
                    )}
                    {!loading && queueTasks.length === 0 && <p className="empty-msg">No jobs in queue.</p>}
                </div>
            </div>

            {/* COLUMN 2: IN PROGRESS */}
            <div className="kanban-column">
                <div className="column-header">
                    <h3>In Progress</h3>
                    <span className="count-badge count-blue">{progressTasks.length}</span>
                </div>
                <div className="task-list">
                    {progressTasks.map(task => (
                        <TaskCard 
                            key={task.id} 
                            task={task}
                            showUpload={true} 
                            onUpload={(file) => handleFileUpload(task.id, file)}
                            isUploading={task.isUploading}
                        />
                    ))}
                    {!loading && progressTasks.length === 0 && <p className="empty-msg">Nothing in progress.</p>}
                </div>
            </div>

            {/* COLUMN 3: UPLOADED */}
            <div className="kanban-column">
                <div className="column-header">
                    <h3>Uploaded</h3>
                    <span className="count-badge count-green">{uploadedTasks.length}</span>
                </div>
                <div className="task-list">
                    {uploadedTasks.map(task => (
                        <TaskCard key={task.id} task={task} isUploaded={true} />
                    ))}
                    {!loading && uploadedTasks.length === 0 && <p className="empty-msg">No uploads yet.</p>}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}

// Sub-component
function TaskCard({ task, onNext, isUploaded, canMove, showUpload, onUpload, isUploading, actionLabel }) {
    const [selectedFile, setSelectedFile] = useState(null);

    return (
        <div className="task-card" style={{opacity: (canMove || isUploaded || showUpload) ? 1 : 0.7}}>
            <div className="card-top">
                <h4 className="task-client">{task.client}</h4>
                <div style={{display:'flex', gap:'5px'}}>
                    {!isUploaded && <span className="status-pill-small">{task.status}</span>}
                    <span className={`priority-pill ${task.priority.toLowerCase()}`}>{task.priority}</span>
                </div>
            </div>
            
            <span className="task-event">{task.event}</span>
            
            {showUpload && (
                <div className="upload-section" style={{marginBottom:'10px', padding:'10px', background:'#334155', borderRadius:'6px'}}>
                    <input 
                        type="file" 
                        onChange={(e) => setSelectedFile(e.target.files[0])} 
                        style={{color:'white', fontSize:'12px', width:'100%', marginBottom:'8px'}} 
                    />
                    <button 
                        className="btn-upload-action"
                        onClick={() => onUpload(selectedFile)}
                        disabled={!selectedFile || isUploading}
                        style={{
                            width:'100%', padding:'6px', fontSize:'12px', 
                            background: isUploading ? '#64748B' : '#3B82F6', 
                            color:'white', border:'none', borderRadius:'4px', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:'5px'
                        }}
                    >
                        {isUploading ? <><FaSpinner className="spin" /> Uploading...</> : <><FaCloudUploadAlt /> Upload to Drive</>}
                    </button>
                </div>
            )}

            <div className="task-footer">
                <span className="task-date">{task.date}</span>
                
                {!isUploaded && !showUpload && (
                    canMove ? (
                        <button className="move-btn" onClick={onNext} title={actionLabel}>
                            <FaArrowRight />
                        </button>
                    ) : (
                        <div style={{color:'#64748B', fontSize:'12px'}}>Waiting</div>
                    )
                )}
                
                {isUploaded && <span className="done-icon"><FaCheck /> Uploaded</span>}
            </div>
        </div>
    );
}

export default Tasks;