import React from 'react';
import { Inbox } from 'lucide-react';
import Button from './Button';

const EmptyState = ({
  title = "No shortened URLs yet",
  description = "Create your first short URL to get started.",
  actionText = "CREATE URL",
  onAction,
  icon,
}) => {
  const IconComponent = icon || Inbox;
  return (
    <div
      className="precision-card"
      style={{
        padding: '3rem 2rem',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '1rem',
      }}
    >
      <div
        style={{
          width: '54px',
          height: '54px',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: 'var(--surface-secondary)',
          border: '1px solid var(--border-card)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'var(--text-muted)',
        }}
      >
        <IconComponent size={26} />
      </div>

      <div>
        <h3 className="mono-label" style={{ fontSize: '1rem', marginBottom: '0.35rem' }}>
          {title}
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '320px' }}>
          {description}
        </p>
      </div>

      {actionText && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionText}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
