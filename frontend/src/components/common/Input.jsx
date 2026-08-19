import React from 'react';

const Input = ({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  error,
  helperText,
  disabled = false,
  required = false,
  icon: Icon,
  badgeTag,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', width: '100%' }}>
      {label && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <label
            htmlFor={inputId}
            className="mono-label"
            style={{ color: error ? 'var(--error)' : 'var(--text-primary)' }}
          >
            {label} {required && <span style={{ color: 'var(--error)' }}>*</span>}
          </label>
          {badgeTag && (
            <span
              className="mono-label"
              style={{
                fontSize: '0.65rem',
                backgroundColor: 'var(--surface-secondary)',
                padding: '2px 6px',
                border: '1px solid var(--border-card)',
                borderRadius: '2px',
                color: 'var(--text-secondary)'
              }}
            >
              {badgeTag}
            </span>
          )}
        </div>
      )}

      <div style={{ position: 'relative', width: '100%' }}>
        {Icon && (
          <div
            style={{
              position: 'absolute',
              left: '0.85rem',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <Icon size={16} />
          </div>
        )}

        <input
          id={inputId}
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          style={{
            width: '100%',
            padding: Icon ? '0.75rem 0.85rem 0.75rem 2.4rem' : '0.75rem 0.85rem',
            fontSize: '0.9rem',
            fontFamily: type === 'password' ? 'var(--font-sans)' : 'var(--font-mono)',
            backgroundColor: 'var(--surface)',
            color: 'var(--text-primary)',
            border: `1px solid ${error ? 'var(--error)' : 'var(--border-card)'}`,
            borderRadius: 'var(--radius-sm)',
            outline: 'none',
            transition: 'border-color 0.15s ease',
            opacity: disabled ? 0.6 : 1,
          }}
          className={`shawty-input ${className}`}
          {...props}
        />
      </div>

      {error ? (
        <span style={{ fontSize: '0.75rem', color: 'var(--error)', fontWeight: '500' }}>
          {error}
        </span>
      ) : helperText ? (
        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {helperText}
        </span>
      ) : null}
    </div>
  );
};

export default Input;
