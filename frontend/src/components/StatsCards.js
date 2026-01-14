import React from 'react';
import { FaDollarSign, FaClock, FaCamera, FaCheckCircle } from 'react-icons/fa';
import '../style/Dashboard.css'; // We will add specific styles there

function StatsCards() {
  const cards = [
    { title: 'Total Revenue', value: '$45,280', icon: <FaDollarSign />, change: '+12.5%', color: 'blue' },
    { title: 'Pending Orders', value: '23', icon: <FaClock />, change: '+5', color: 'orange' },
    { title: 'Active Shoots', value: '8', icon: <FaCamera />, change: '+2', color: 'cyan' },
    { title: 'Completed Today', value: '12', icon: <FaCheckCircle />, change: '+8', color: 'green' },
  ];

  return (
    <div className="stats-grid">
      {cards.map((card, index) => (
        <div key={index} className="stat-card">
          <div className={`icon-box icon-${card.color}`}>
            {card.icon}
          </div>
          <div className="stat-info">
            <span className="stat-title">{card.title}</span>
            <div className="stat-value-row">
                <h3>{card.value}</h3>
                <span className="stat-change">{card.change}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default StatsCards;