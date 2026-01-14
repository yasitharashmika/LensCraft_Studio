import React from 'react';
import Sidebar from '../components/Sidebar';
import '../style/Tasks.css'; // We will create this CSS next

function Tasks() {
  // Dummy data matching your image
  const tasks = [
    {
      id: 1,
      client: 'Sarah Johnson',
      event: 'Wedding Photography',
      date: '2024-01-25',
      priority: 'High',
      status: 'To Do'
    },
    {
      id: 2,
      client: 'Michael Chen',
      event: 'Birthday Party',
      date: '2024-01-23',
      priority: 'Medium',
      status: 'To Do'
    },
    {
      id: 3,
      client: 'Emily Davis',
      event: 'Portrait Session',
      date: '2024-01-22',
      priority: 'High',
      status: 'In Progress'
    },
    {
      id: 4,
      client: 'James Wilson',
      event: 'Corporate Event',
      date: '2024-01-24',
      priority: 'Low',
      status: 'In Progress'
    },
    {
      id: 5,
      client: 'Lisa Anderson',
      event: 'Family Photos',
      date: '2024-01-21',
      priority: 'Completed', // Special case for Uploaded column
      status: 'Uploaded'
    }
  ];

  // Helper function to filter tasks by status
  const getTasksByStatus = (status) => tasks.filter(task => task.status === status);

  return (
    <div className="dashboard-container">
      <Sidebar role="Editor" />

      <div className="main-content">
        <header className="dashboard-header">
            <h1>Editor Workstation</h1>
            <p>Manage your editing tasks</p>
        </header>

        {/* Kanban Board Layout */}
        <div className="kanban-board">
            
            {/* COLUMN 1: TO DO */}
            <div className="kanban-column">
                <div className="column-header">
                    <h3>To Do</h3>
                    <span className="count-badge count-orange">
                        {getTasksByStatus('To Do').length}
                    </span>
                </div>
                <div className="task-list">
                    {getTasksByStatus('To Do').map(task => (
                        <TaskCard key={task.id} task={task} />
                    ))}
                </div>
            </div>

            {/* COLUMN 2: IN PROGRESS */}
            <div className="kanban-column">
                <div className="column-header">
                    <h3>In Progress</h3>
                    <span className="count-badge count-blue">
                        {getTasksByStatus('In Progress').length}
                    </span>
                </div>
                <div className="task-list">
                    {getTasksByStatus('In Progress').map(task => (
                        <TaskCard key={task.id} task={task} />
                    ))}
                </div>
            </div>

            {/* COLUMN 3: UPLOADED */}
            <div className="kanban-column">
                <div className="column-header">
                    <h3>Uploaded</h3>
                    <span className="count-badge count-green">
                        {getTasksByStatus('Uploaded').length}
                    </span>
                </div>
                <div className="task-list">
                    {getTasksByStatus('Uploaded').map(task => (
                        <TaskCard key={task.id} task={task} isUploaded={true} />
                    ))}
                </div>
            </div>

        </div>
      </div>
    </div>
  );
}

// Sub-component for individual cards to keep code clean
function TaskCard({ task, isUploaded }) {
    return (
        <div className="task-card">
            <h4 className="task-client">{task.client}</h4>
            <span className="task-event">{task.event}</span>
            
            <div className="task-footer">
                <span className="task-date">{task.date}</span>
                
                {/* Badge Logic */}
                {isUploaded ? (
                    <span className="priority-badge badge-completed">Completed</span>
                ) : (
                    <span className={`priority-badge badge-${task.priority.toLowerCase()}`}>
                        {task.priority}
                    </span>
                )}
            </div>
        </div>
    );
}

export default Tasks;