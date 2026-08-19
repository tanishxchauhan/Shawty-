import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink, BarChart3, Trash2, Calendar, MousePointerClick } from 'lucide-react';
import CopyButton from '../common/CopyButton';
import { formatDate } from '../../utils/formatDate';

const UrlRow = ({ urlItem, onDeleteClick }) => {
  const navigate = useNavigate();

  const { id, shortUrl, originalUrl, createdAt, clicks, shortCode } = urlItem;

  const handleOpen = (e) => {
    e.stopPropagation();
    window.open(shortUrl, '_blank', 'noopener,noreferrer');
  };

  const handleAnalytics = (e) => {
    e.stopPropagation();
    navigate(`/analytics/${id || shortCode}`);
  };

  return (
    <div
      className="precision-card"
      style={{
        padding: '1.25rem 1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.85rem',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border-card)',
        borderRadius: 'var(--radius-md)',
      }}
    >
      {/* Top Header: Short URL & Main Quick Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.5rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '1rem',
              fontWeight: '700',
              color: 'var(--accent)',
            }}
          >
            {shortUrl}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <CopyButton text={shortUrl} size="sm" />

          <button
            type="button"
            onClick={handleOpen}
            style={{
              padding: '0.35rem 0.55rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Open link in new tab"
            aria-label="Open Link"
          >
            <ExternalLink size={14} />
          </button>

          <button
            type="button"
            onClick={handleAnalytics}
            style={{
              padding: '0.35rem 0.65rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.3rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              fontWeight: '700',
            }}
            title="View Analytics"
          >
            <BarChart3 size={14} />
            <span>ANALYTICS</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteClick(urlItem)}
            style={{
              padding: '0.35rem 0.55rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--error)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Delete URL"
            aria-label="Delete URL"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Original Long Target URL */}
      <div
        style={{
          fontSize: '0.8rem',
          color: 'var(--text-secondary)',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {originalUrl}
      </div>

      {/* Footer Badges: Created Date & Total Clicks */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          pt: '0.5rem',
          borderTop: '1px dashed var(--border-light)',
          fontSize: '0.75rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Calendar size={13} />
          <span>{formatDate(createdAt)}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-primary)', fontWeight: '600' }}>
          <MousePointerClick size={13} color="var(--accent)" />
          <span>{clicks.toLocaleString()} Clicks</span>
        </div>
      </div>
    </div>
  );
};

export default UrlRow;
