import React from 'react';

const ChartCard = ({ title, description, children }) => {
  return (
    <div className="glass rounded-3xl p-6 border border-white card-hover overflow-hidden">
      <div className="mb-6">
        <h3 className="text-xl font-bold text-gray-900">{title}</h3>
        <p className="text-sm font-medium text-gray-500">{description}</p>
      </div>
      <div className="w-full">
        {children}
      </div>
    </div>
  );
};

export default ChartCard;
