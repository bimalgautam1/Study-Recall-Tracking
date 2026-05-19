import React from 'react';

const StatCard = ({ title, value, icon: Icon, color, description, highlight }) => {
  return (
    <div className={`glass rounded-3xl p-6 card-hover border border-white ${highlight ? 'ring-2 ring-primary-500 ring-offset-2' : ''}`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-2xl ${color} text-white shadow-lg`}>
          <Icon size={24} />
        </div>
      </div>
      <div>
        <h3 className="text-gray-500 font-bold text-xs uppercase tracking-wider mb-1">{title}</h3>
        <p className="text-3xl font-black text-gray-900">{value ?? 0}</p>
        <p className="text-xs text-gray-400 mt-2 font-medium">{description}</p>
      </div>
    </div>
  );
};

export default StatCard;
