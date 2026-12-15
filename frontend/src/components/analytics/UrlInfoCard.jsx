import React from 'react';
import { ExternalLink, Calendar, Clock, Lock, Target, Shield } from 'lucide-react';
import Button from '../common/Button';
import { formatDate } from '../../utils/formatDate';

const UrlInfoCard = ({ urlData }) => {
  if (!urlData) return null;

  const {
    originalUrl,
    createdAt,
    lastAccessed,
    isActive = true,
    expiresAt,
    maxClicks,
    clicks = 0,
    isPasswordProtected,
  } = urlData;

  const isExpired = expiresAt && new Date() > new Date(expiresAt);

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

      {/* URL Meta Details & Security Card */}
      <div
        className="precision-card"
        style={{
          padding: '1.25rem 1.5rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
          backgroundColor: 'var(--surface)',
        }}
      >
        <span className="mono-label" style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>
          SECURITY & CONFIGURATION
        </span>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
            <Shield size={14} />
            <span>Link Status:</span>
          </div>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontWeight: '700',
              fontSize: '0.75rem',
              color: !isActive ? '#F59E0B' : isExpired ? '#EF4444' : 'var(--success)',
            }}
          >
            {!isActive ? 'PAUSED' : isExpired ? 'EXPIRED' : 'ACTIVE'}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
            <Lock size={14} />
            <span>Passcode:</span>
          </div>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontWeight: '700',
              fontSize: '0.75rem',
              color: isPasswordProtected ? 'var(--accent)' : 'var(--text-muted)',
            }}
          >
            {isPasswordProtected ? 'ENABLED' : 'DISABLED'}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
            <Calendar size={14} />
            <span>Expires:</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.8rem' }}>
            {expiresAt ? formatDate(expiresAt) : 'Never (Permanent)'}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
            <Target size={14} />
            <span>Click Limit:</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--text-primary)', fontSize: '0.8rem' }}>
            {maxClicks ? `${clicks} / ${maxClicks}` : 'Unlimited'}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', borderTop: '1px dashed var(--border-light)', paddingTop: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', color: 'var(--text-muted)' }}>
            <Clock size={14} />
            <span>Last Accessed:</span>
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: '600', color: 'var(--accent)', fontSize: '0.8rem' }}>
            {lastAccessed || 'Recently'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default UrlInfoCard;
