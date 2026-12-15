import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ExternalLink,
  BarChart3,
  Trash2,
  Calendar,
  MousePointerClick,
  Edit2,
  QrCode as QrIcon,
  Play,
  Pause,
  Lock,
  Clock,
  Target,
} from 'lucide-react';
import CopyButton from '../common/CopyButton';
import { formatDate } from '../../utils/formatDate';

const UrlRow = ({ urlItem, onDeleteClick, onEditClick, onQrClick, onToggleClick }) => {
  const navigate = useNavigate();

  const {
    id,
    shortUrl,
    originalUrl,
    createdAt,
    clicks,
    shortCode,
    isActive = true,
    expiresAt,
    maxClicks,
    isPasswordProtected,
    tags = [],
  } = urlItem;

  const isExpired = expiresAt && new Date() > new Date(expiresAt);
  const isCapped = maxClicks && clicks >= maxClicks;
  const isPaused = isActive === false;

  const getStatusBadge = () => {
    if (isPaused) {
      return {
        label: 'PAUSED',
        color: '#F59E0B',
        bg: 'rgba(245, 158, 11, 0.12)',
        border: 'rgba(245, 158, 11, 0.4)',
      };
    }
    if (isExpired) {
      return {
        label: 'EXPIRED',
        color: '#EF4444',
        bg: 'rgba(239, 68, 68, 0.12)',
        border: 'rgba(239, 68, 68, 0.4)',
      };
    }
    if (isCapped) {
      return {
        label: 'MAX REACHED',
        color: '#8B5CF6',
        bg: 'rgba(139, 92, 246, 0.12)',
        border: 'rgba(139, 92, 246, 0.4)',
      };
    }
    return {
      label: 'ACTIVE',
      color: '#10B981',
      bg: 'rgba(16, 185, 129, 0.12)',
      border: 'rgba(16, 185, 129, 0.4)',
    };
  };

  const status = getStatusBadge();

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
      {/* Top Header: Short URL, Status Pill & Action Controls */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.6rem',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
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

          {/* Status Badge */}
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.7rem',
              fontWeight: '700',
              letterSpacing: '0.04em',
              padding: '2px 8px',
              borderRadius: 'var(--radius-sm)',
              color: status.color,
              backgroundColor: status.bg,
              border: `1px solid ${status.border}`,
            }}
          >
            {status.label}
          </span>

          {/* Option Indicator Icons */}
          {isPasswordProtected && (
            <span
              title="Password protected link"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2rem',
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                color: 'var(--accent)',
                backgroundColor: 'var(--surface-secondary)',
                border: '1px solid var(--border-light)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <Lock size={11} />
              <span>PASSCODE</span>
            </span>
          )}

          {expiresAt && (
            <span
              title={`Expires on ${new Date(expiresAt).toLocaleString()}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2rem',
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                color: isExpired ? 'var(--error)' : 'var(--text-secondary)',
                backgroundColor: 'var(--surface-secondary)',
                border: '1px solid var(--border-light)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <Clock size={11} />
              <span>{isExpired ? 'EXPIRED' : `EXP: ${formatDate(expiresAt)}`}</span>
            </span>
          )}

          {maxClicks && (
            <span
              title={`Max click limit: ${maxClicks}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.2rem',
                fontSize: '0.7rem',
                fontFamily: 'var(--font-mono)',
                color: isCapped ? '#8B5CF6' : 'var(--text-secondary)',
                backgroundColor: 'var(--surface-secondary)',
                border: '1px solid var(--border-light)',
                padding: '2px 6px',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <Target size={11} />
              <span>{clicks} / {maxClicks} CLICKS</span>
            </span>
          )}
        </div>

        {/* Action Controls Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', flexWrap: 'wrap' }}>
          <CopyButton text={shortUrl} size="sm" />

          {/* Open Link */}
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

          {/* QR Code Modal Trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onQrClick) onQrClick(urlItem);
            }}
            style={{
              padding: '0.35rem 0.55rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--accent)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title="Get QR Code"
            aria-label="Get QR Code"
          >
            <QrIcon size={14} />
          </button>

          {/* Pause / Resume Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onToggleClick) onToggleClick(urlItem);
            }}
            style={{
              padding: '0.35rem 0.55rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-card)',
              borderRadius: 'var(--radius-sm)',
              color: isActive ? '#F59E0B' : '#10B981',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
            }}
            title={isActive ? 'Pause Link' : 'Resume Link'}
            aria-label={isActive ? 'Pause Link' : 'Resume Link'}
          >
            {isActive ? <Pause size={14} /> : <Play size={14} />}
          </button>

          {/* Edit Settings Modal Trigger */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (onEditClick) onEditClick(urlItem);
            }}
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
            title="Edit Link Settings"
            aria-label="Edit Link Settings"
          >
            <Edit2 size={14} />
          </button>

          {/* View Analytics */}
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

          {/* Delete URL */}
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

      {/* Tags */}
      {tags && tags.length > 0 && (
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {tags.map((tag, i) => (
            <span
              key={i}
              style={{
                fontSize: '0.68rem',
                fontFamily: 'var(--font-mono)',
                padding: '1px 6px',
                borderRadius: '3px',
                backgroundColor: 'var(--accent-light)',
                border: '1px solid var(--accent)',
                color: 'var(--accent)',
                fontWeight: '600',
              }}
            >
              #{tag}
            </span>
          ))}
        </div>
      )}

      {/* Footer Badges: Created Date & Total Clicks */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1.25rem',
          paddingTop: '0.5rem',
          borderTop: '1px dashed var(--border-light)',
          fontSize: '0.75rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-muted)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
          <Calendar size={13} />
          <span>Created {formatDate(createdAt)}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--text-primary)', fontWeight: '600' }}>
          <MousePointerClick size={13} color="var(--accent)" />
          <span>{(clicks || 0).toLocaleString()} Clicks</span>
        </div>
      </div>
    </div>
  );
};

export default UrlRow;
