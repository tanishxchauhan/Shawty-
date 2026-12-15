import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { X, Download, Copy, Check, QrCode as QrIcon } from 'lucide-react';
import Button from './Button';

const QrCodeModal = ({ isOpen, onClose, shortUrl, shortCode }) => {
  const [dataUrl, setDataUrl] = useState('');
  const [svgString, setSvgString] = useState('');
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isOpen || !shortUrl) return;

    let isMounted = true;
    setLoading(true);

    // Generate high-resolution PNG data URL
    QRCode.toDataURL(shortUrl, {
      width: 400,
      margin: 2,
      color: {
        dark: '#0C0A09',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => {
        if (isMounted) {
          setDataUrl(url);
          setLoading(false);
        }
      })
      .catch((err) => {
        console.error('Failed to generate QR code:', err);
        if (isMounted) setLoading(false);
      });

    // Generate scalable vector SVG
    QRCode.toString(shortUrl, {
      type: 'svg',
      margin: 2,
      color: {
        dark: '#0C0A09',
        light: '#FFFFFF',
      },
    })
      .then((svg) => {
        if (isMounted) setSvgString(svg);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
    };
  }, [isOpen, shortUrl]);

  // Handle ESC key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const downloadPng = () => {
    if (!dataUrl) return;
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `${shortCode || 'shawty'}-qrcode.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const downloadSvg = () => {
    if (!svgString) return;
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const blobUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = blobUrl;
    a.download = `${shortCode || 'shawty'}-qrcode.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(blobUrl);
  };

  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(shortUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '1.25rem',
      }}
      onClick={onClose}
    >
      <div
        className="precision-card"
        style={{
          width: '100%',
          maxWidth: '420px',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '1.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          position: 'relative',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div
              style={{
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--accent-light)',
                border: '1px solid var(--accent)',
                color: 'var(--accent)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <QrIcon size={18} />
            </div>
            <div>
              <h2
                className="mono-label"
                style={{ fontSize: '0.95rem', margin: 0, color: 'var(--text-primary)' }}
              >
                QR CODE
              </h2>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                /{shortCode}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              padding: '0.25rem',
              display: 'flex',
              alignItems: 'center',
            }}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* QR Code Canvas Box */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#FFFFFF',
            padding: '1.5rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border-light)',
          }}
        >
          {loading ? (
            <div style={{ height: '220px', display: 'flex', alignItems: 'center', color: '#78716C', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}>
              Generating QR Code...
            </div>
          ) : dataUrl ? (
            <img
              src={dataUrl}
              alt={`QR code for ${shortUrl}`}
              style={{
                width: '220px',
                height: '220px',
                display: 'block',
                imageRendering: 'pixelated',
              }}
            />
          ) : (
            <div style={{ color: '#EF4444', fontSize: '0.85rem' }}>
              Failed to generate QR code.
            </div>
          )}

          <div
            style={{
              marginTop: '0.75rem',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              fontWeight: '700',
              color: '#1C1917',
              letterSpacing: '0.04em',
            }}
          >
            SHAWTY // {shortCode}
          </div>
        </div>

        {/* Short URL readout */}
        <div
          style={{
            padding: '0.5rem 0.75rem',
            backgroundColor: 'var(--surface-secondary)',
            border: '1px solid var(--border-card)',
            borderRadius: 'var(--radius-sm)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.8rem',
            fontFamily: 'var(--font-mono)',
          }}
        >
          <span
            style={{
              color: 'var(--accent)',
              fontWeight: '700',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {shortUrl}
          </span>
          <button
            type="button"
            onClick={copyUrl}
            style={{
              background: 'none',
              border: 'none',
              color: copied ? 'var(--success)' : 'var(--text-muted)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '0.25rem',
              fontSize: '0.75rem',
              fontFamily: 'inherit',
              fontWeight: '600',
            }}
          >
            {copied ? <Check size={14} /> : <Copy size={14} />}
            <span>{copied ? 'COPIED' : 'COPY'}</span>
          </button>
        </div>

        {/* Download Action Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
          <Button
            variant="primary"
            size="sm"
            onClick={downloadPng}
            icon={Download}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            DOWNLOAD PNG
          </Button>

          <Button
            variant="secondary"
            size="sm"
            onClick={downloadSvg}
            icon={Download}
            style={{ width: '100%', justifyContent: 'center' }}
          >
            DOWNLOAD SVG
          </Button>
        </div>
      </div>
    </div>
  );
};

export default QrCodeModal;
