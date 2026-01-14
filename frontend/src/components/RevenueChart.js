import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function RevenueChart() {
  const [view, setView] = useState('Monthly'); // Default view

  // 1. Define Data for different views
  const dataMap = {
    Monthly: [
      { name: 'Jan', revenue: 4000 },
      { name: 'Feb', revenue: 3000 },
      { name: 'Mar', revenue: 5000 },
      { name: 'Apr', revenue: 4500 },
      { name: 'May', revenue: 6000 },
      { name: 'Jun', revenue: 5500 },
      { name: 'Jul', revenue: 7000 },
      { name: 'Aug', revenue: 8000 },
      { name: 'Sep', revenue: 7500 },
      { name: 'Oct', revenue: 9000 },
      { name: 'Nov', revenue: 8500 },
      { name: 'Dec', revenue: 11000 },
    ],
    Weekly: [
      { name: 'Mon', revenue: 1200 },
      { name: 'Tue', revenue: 900 },
      { name: 'Wed', revenue: 1500 },
      { name: 'Thu', revenue: 800 },
      { name: 'Fri', revenue: 2000 },
      { name: 'Sat', revenue: 3500 }, // Weekends usually higher for studios
      { name: 'Sun', revenue: 3000 },
    ],
    Daily: [
      { name: '09:00', revenue: 0 },
      { name: '10:00', revenue: 150 },
      { name: '11:00', revenue: 300 },
      { name: '12:00', revenue: 200 },
      { name: '13:00', revenue: 500 },
      { name: '14:00', revenue: 450 },
      { name: '15:00', revenue: 600 },
      { name: '16:00', revenue: 800 },
      { name: '17:00', revenue: 400 },
      { name: '18:00', revenue: 200 },
    ]
  };

  return (
    <div className="chart-container">
      {/* Header with Title and Buttons */}
      <div className="chart-header">
        <h3>{view} Revenue</h3>
        
        <div className="chart-tabs">
            {['Daily', 'Weekly', 'Monthly'].map((tab) => (
                <button 
                    key={tab}
                    className={`chart-tab-btn ${view === tab ? 'active' : ''}`}
                    onClick={() => setView(tab)}
                >
                    {tab}
                </button>
            ))}
        </div>
      </div>

      {/* The Chart */}
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <AreaChart data={dataMap[view]}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8'}} prefix="$" />
            <Tooltip 
                contentStyle={{ backgroundColor: '#1E293B', borderColor: '#334155', color: '#fff' }} 
                itemStyle={{ color: '#06B6D4' }}
            />
            <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#3B82F6" 
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
                animationDuration={1000} 
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default RevenueChart;