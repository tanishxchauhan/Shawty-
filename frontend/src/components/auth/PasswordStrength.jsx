import React from 'react';
import { Check, X } from 'lucide-react';
import { evaluatePasswordStrength } from '../../utils/validation';

const PasswordStrength = ({ password = '' }) => {
  if (!password) return null;

  const { label, color, percent, checks } = evaluatePasswordStrength(password);

  const requirements = [
    { label: '8+ Characters', met: checks.minLength },
    { label: 'Uppercase Letter (A-Z)', met: checks.hasUppercase },
    { label: 'Lowercase Letter (a-z)', met: checks.hasLowercase },
    { label: 'Number (0-9)', met: checks.hasNumber },
    { label: 'Special Character (!@#$)', met: checks.hasSpecial },
  ];

  return (
    <div
      style={{
        marginTop: '0.5rem',
        padding: '0.75rem',
        backgroundColor: 'var(--surface-secondary)',
        border: '1px solid var(--border-light)',
        borderRadius: 'var(--radius-sm)',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="mono-label" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
          PASSWORD STRENGTH:
        </span>
        <span
          className="mono-label"
          style={{ fontSize: '0.75rem', color: color, fontWeight: '700' }}
        >
          {label.toUpperCase()}
        </span>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          height: '4px',
          width: '100%',
          backgroundColor: 'var(--border-light)',
          borderRadius: '2px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${percent}%`,
            backgroundColor: color,
            transition: 'all 0.25s ease',
          }}
        />
      </div>

      {/* Requirement Checklist */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
          gap: '0.35rem',
          marginTop: '0.25rem',
        }}
      >
        {requirements.map((req, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontSize: '0.7rem',
              color: req.met ? 'var(--success)' : 'var(--text-muted)',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {req.met ? <Check size={12} color="var(--success)" /> : <X size={12} color="var(--text-muted)" />}
            <span>{req.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrength;
