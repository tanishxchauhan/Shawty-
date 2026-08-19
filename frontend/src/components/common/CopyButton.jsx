import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { copyToClipboard } from '../../utils/clipboard';

const CopyButton = ({ text, size = 'md', className = '', variant = 'secondary' }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e) => {
    e.stopPropagation();
    if (!text) return;
    const success = await copyToClipboard(text);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const isSmall = size === 'sm';

  return (
    <button
      type="button"
      onClick={handleCopy}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.35rem',
        padding: isSmall ? '0.35rem 0.65rem' : '0.5rem 1rem',
        fontSize: isSmall ? '0.75rem' : '0.85rem',
        fontWeight: '700',
        fontFamily: 'var(--font-mono)',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
        backgroundColor: copied ? 'var(--success-bg)' : 'var(--surface-secondary)',
        color: copied ? 'var(--success)' : 'var(--text-primary)',
        border: `1px solid ${copied ? 'var(--success)' : 'var(--border-card)'}`,
        borderRadius: 'var(--radius-sm)',
        cursor: 'pointer',
        transition: 'all 0.15s ease-in-out',
      }}
      aria-label="Copy URL to clipboard"
      className={`shawty-copy-btn ${className}`}
    >
      {copied ? (
        <>
          <Check size={isSmall ? 13 : 15} color="var(--success)" />
          <span>COPIED ✓</span>
        </>
      ) : (
        <>
          <Copy size={isSmall ? 13 : 15} />
          <span>COPY</span>
        </>
      )}
    </button>
  );
};

export default CopyButton;
