import React from 'react';
import LoadingSpinner from './LoadingSpinner';

const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  loading = false,
  onClick,
  className = '',
  icon: Icon,
  ...props
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'primary':
        return {
          backgroundColor: 'var(--accent-btn)',
          color: 'var(--accent-btn-text)',
          border: '1px solid var(--border-card)',
          boxShadow: 'var(--shadow-sm)',
        };
      case 'secondary':
        return {
          backgroundColor: 'var(--surface-secondary)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-card)',
        };
      case 'danger':
        return {
          backgroundColor: 'var(--error)',
          color: '#FFFFFF',
          border: '1px solid var(--border-card)',
        };
      case 'ghost':
        return {
          backgroundColor: 'transparent',
          color: 'var(--text-primary)',
          border: '1px solid transparent',
        };
      default:
        return {};
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case 'sm':
        return { padding: '0.4rem 0.8rem', fontSize: '0.8rem' };
      case 'lg':
        return { padding: '0.85rem 1.75rem', fontSize: '1rem' };
      default:
        return { padding: '0.65rem 1.25rem', fontSize: '0.875rem' };
    }
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        fontWeight: '700',
        fontFamily: 'var(--font-mono)',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        borderRadius: 'var(--radius-sm)',
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.65 : 1,
        width: fullWidth ? '100%' : 'auto',
        transition: 'all 0.15s ease-in-out',
        ...getVariantStyles(),
        ...getSizeStyles(),
      }}
      className={`shawty-btn ${className}`}
      {...props}
    >
      {loading ? (
        <>
          <LoadingSpinner size="sm" color={variant === 'primary' ? '#FFFFFF' : 'currentColor'} />
          <span>LOADING...</span>
        </>
      ) : (
        <>
          {Icon && <Icon size={size === 'sm' ? 14 : size === 'lg' ? 20 : 16} />}
          <span>{children}</span>
        </>
      )}
    </button>
  );
};

export default Button;
