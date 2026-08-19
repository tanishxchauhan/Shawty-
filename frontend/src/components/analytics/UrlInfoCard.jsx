import React from 'react';
import { ExternalLink, Calendar, Clock } from 'lucide-react';
import Button from '../common/Button';
import { formatDate } from '../../utils/formatDate';

const UrlInfoCard = ({ urlData }) => {
  if (!urlData) return null;

  const { originalUrl, createdAt, lastAccessed } = urlData;

  const handleVisitSource = () => {
    if (originalUrl) {
      window.open(originalUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
        gap: '1rem',
      }}
    >
      {/* Original Target Card */}
      <div
        className="precision-card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: '1rem',
          backgroundColor: 'var(--surface)',
        }}
      >
        <div>
          <span className="mono-label" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
            ORIGINAL TARGET
          </span>
          <p
            style={{
              fontSize: '0.85rem',
              color: 'var(--text-primary)',
              marginTop: '0.35rem',
              wordBreak: 'break-all',
            }}
          >
            {originalUrl}
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={handleVisitSource}
          icon={ExternalLink}
          style={{ width: 'fit-content' }}
        >
          VISIT SOURCE ↗
        </Button>
      </div>

      {/* URL Meta Details Card */}
      <div
        className="precision-card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.85rem',
          backgroundColor: 'var(--surface)',
        }}
      >
        <span className="mono-label" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
          METADATA & TIMESTAMPS
        </span>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
            <Calendar size={14} />
            <span>Created:</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-primary)' }}>
            {formatDate(createdAt)}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
            <Clock size={14} />
            <span>Last Accessed:</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--accent)' }}>
            {lastAccessed || 'Recently'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UrlInfoCard;
