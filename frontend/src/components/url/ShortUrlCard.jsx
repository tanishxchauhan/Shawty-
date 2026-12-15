import React, { useState } from 'react';
import { ExternalLink, CheckCircle, QrCode as QrIcon, Lock, Clock, Target } from 'lucide-react';
import CopyButton from '../common/CopyButton';
import Button from '../common/Button';
import QrCodeModal from '../common/QrCodeModal';

const ShortUrlCard = ({ shortUrlData }) => {
  const [qrModalOpen, setQrModalOpen] = useState(false);

  if (!shortUrlData) return null;

  const { shortUrl, originalUrl, shortCode, isPasswordProtected, expiresAt, maxClicks } = shortUrlData;

  const handleOpen = () => {
    if (shortUrl) {
      window.open(shortUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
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
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--success)' }}>
            <CheckCircle size={18} />
            <span className="mono-label" style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>
              Your short URL is ready:
            </span>
          </div>

          {/* Option Badges */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
            {isPasswordProtected && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-mono)',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  backgroundColor: 'rgba(217, 119, 6, 0.15)',
                  border: '1px solid var(--accent)',
                  color: 'var(--accent)',
                  fontWeight: '700',
                }}
              >
                <Lock size={11} />
                LOCKED
              </span>
            )}
            {expiresAt && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-mono)',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  backgroundColor: 'var(--surface-dark)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                  fontWeight: '600',
                }}
              >
                <Clock size={11} />
                EXPIRES {new Date(expiresAt).toLocaleDateString()}
              </span>
            )}
            {maxClicks && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  fontSize: '0.7rem',
                  fontFamily: 'var(--font-mono)',
                  padding: '2px 6px',
                  borderRadius: '3px',
                  backgroundColor: 'var(--surface-dark)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-secondary)',
                  fontWeight: '600',
                }}
              >
                <Target size={11} />
                MAX {maxClicks} CLICKS
              </span>
            )}
          </div>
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

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setQrModalOpen(true)}
              icon={QrIcon}
              title="Generate QR code"
            >
              QR CODE
            </Button>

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

      {/* QR Code Generator Modal */}
      <QrCodeModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        shortUrl={shortUrl}
        shortCode={shortCode}
      />
    </>
  );
};

export default ShortUrlCard;
