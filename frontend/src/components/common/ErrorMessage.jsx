import React from 'react';
import { AlertTriangle } from 'lucide-react';

const ErrorMessage = ({ message, onRetry }) => {
  if (!message) return null;

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.75rem',
        padding: '0.85rem 1rem',
        backgroundColor: 'var(--error-bg)',
        border: '1px solid var(--error)',
        borderRadius: 'var(--radius-sm)',
        color: 'var(--error)',
        fontSize: '0.875rem',
        margin: '0.5rem 0',
      }}
    >
      <AlertTriangle size={18} style={{ flexShrink: 0 }} />
      <div style={{ flex: 1, fontWeight: '500' }}>{message}</div>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--error)',
            fontWeight: '700',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.75rem',
            textDecoration: 'underline',
            cursor: 'pointer',
          }}
        >
          RETRY
        </button>
      )}
    </div>
  );
};

export default ErrorMessage;
