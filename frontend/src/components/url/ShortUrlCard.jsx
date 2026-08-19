import React from 'react';
import { ExternalLink, CheckCircle } from 'lucide-react';
import CopyButton from '../common/CopyButton';
import Button from '../common/Button';

const ShortUrlCard = ({ shortUrlData }) => {
  if (!shortUrlData) return null;

  const { shortUrl, originalUrl } = shortUrlData;

  const handleOpen = () => {
    if (shortUrl) {
      window.open(shortUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      className="precision-card"
      style={{
        marginTop: '1.5rem',
        padding: '1.5rem',
        backgroundColor: 'var(--surface-secondary)',
        border: '1.5px solid var(--accent)',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
        <CheckCircle size={18} />
        <span className="mono-label" style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>
          Your short URL is ready:
        </span>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.75rem',
          backgroundColor: 'var(--surface)',
          padding: '0.85rem 1.25rem',
          border: '1px solid var(--border-card)',
          borderRadius: 'var(--radius-sm)',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '1.1rem',
            fontWeight: '700',
            color: 'var(--accent)',
            wordBreak: 'break-all',
          }}
        >
          {shortUrl}
        </span>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CopyButton text={shortUrl} />
          
          <Button
            variant="secondary"
            size="sm"
            onClick={handleOpen}
            icon={ExternalLink}
          >
            OPEN
          </Button>
        </div>
      </div>

      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', wordBreak: 'break-all' }}>
        <span className="mono-label" style={{ fontSize: '0.65rem', marginRight: '0.4rem' }}>
          TARGET:
        </span>
        {originalUrl}
      </div>
    </div>
  );
};

export default ShortUrlCard;
