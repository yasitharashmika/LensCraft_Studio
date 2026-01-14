import React from 'react';

function RecentOrders() {
  const orders = [
    { id: 'ORD-2024-001', client: 'Sarah Johnson', service: 'Wedding Photography', date: '2024-01-20', amount: '$2,500', status: 'Completed' },
    { id: 'ORD-2024-002', client: 'Michael Chen', service: 'Passport Photos', date: '2024-01-21', amount: '$45', status: 'Pending' },
    { id: 'ORD-2024-003', client: 'Emily Davis', service: 'Family Session', date: '2024-01-21', amount: '$350', status: 'Active' },
    { id: 'ORD-2024-004', client: 'James Wilson', service: 'Corporate Event', date: '2024-01-22', amount: '$1,800', status: 'Pending' },
  ];

  return (
    <div className="recent-orders-container">
      <h3>Recent Orders</h3>
      <table className="dashboard-table">
        <thead>
          <tr>
            <th>Order ID</th>
            <th>Client</th>
            <th>Service</th>
            <th>Date</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td style={{fontWeight: 'bold', color: 'white'}}>{order.id}</td>
              <td>{order.client}</td>
              <td>{order.service}</td>
              <td>{order.date}</td>
              <td style={{fontWeight: 'bold'}}>{order.amount}</td>
              <td>
                <span className={`status-badge ${order.status.toLowerCase()}`}>
                    {order.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default RecentOrders;