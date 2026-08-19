import React from 'react';
import { TrendingUp } from 'lucide-react';

const AnalyticsCard = ({ title, value, growth, icon: Icon }) => {
  return (
    <div
      className="precision-card"
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.75rem',
        backgroundColor: 'var(--surface)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mono-label" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
          {title}
        </span>
        {Icon && <Icon size={18} color="var(--accent)" />}
      </div>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.75rem' }}>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '2.4rem',
            fontWeight: '800',
            color: 'var(--text-primary)',
            lineHeight: 1,
          }}
        >
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>

        {growth && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.2rem',
              fontSize: '0.75rem',
              fontWeight: '700',
              fontFamily: 'var(--font-mono)',
              color: 'var(--success)',
              backgroundColor: 'var(--success-bg)',
              padding: '2px 6px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--success)',
            }}
          >
            <TrendingUp size={12} />
            {growth}
          </span>
        )}
      </div>
    </div>
  );
};

export default AnalyticsCard;
