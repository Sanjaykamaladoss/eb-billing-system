import React from 'react';

export const StatCard = ({ title, value, subtitle, icon: Icon, color = 'primary', isCurrency = false }) => {
  return (
    <div className="kpi-card">
      <div>
        <div className="text-muted small fw-semibold text-uppercase tracking-wide mb-1" style={{ fontSize: '0.78rem' }}>
          {title}
        </div>
        <div className="fs-3 fw-bold text-dark font-sans lh-1 my-1">
          {isCurrency && '₹'}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}
        </div>
        {subtitle && (
          <div className="text-muted small mt-2 d-flex align-items-center gap-1" style={{ fontSize: '0.8rem' }}>
            {subtitle}
          </div>
        )}
      </div>
      {Icon && (
        <div className={`kpi-icon-box kpi-icon-${color}`}>
          <Icon size={24} />
        </div>
      )}
    </div>
  );
};
