import React from 'react';
import { Link2 } from 'lucide-react';

const AuthForm = ({ title, subtitle, children }) => {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 'calc(100vh - 200px)',
        padding: '1rem 0',
      }}
    >
      <div
        className="precision-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          padding: '2.25rem 2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: '1.25rem',
        }}
      >
        {/* Brand Icon Header */}
        <div style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-sm)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--accent)',
              marginBottom: '0.75rem',
            }}
          >
            <Link2 size={22} strokeWidth={2.5} />
          </div>

          <h1
            className="mono-label"
            style={{ fontSize: '1.4rem', color: 'var(--text-primary)', margin: 0 }}
          >
            {title}
          </h1>

          {subtitle && (
            <p
              style={{
                fontSize: '0.85rem',
                color: 'var(--text-secondary)',
                marginTop: '0.35rem',
              }}
            >
              {subtitle}
            </p>
          )}
        </div>

        {children}
      </div>
    </div>
  );
};

export default AuthForm;
