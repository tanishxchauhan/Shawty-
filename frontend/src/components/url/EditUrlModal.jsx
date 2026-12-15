import React, { useState, useEffect } from 'react';
import { X, Save, Clock, Lock, Target, Play, Pause, AlertCircle, Tag } from 'lucide-react';
import Button from '../common/Button';
import Input from '../common/Input';
import { updateUrl } from '../../services/api';

const EditUrlModal = ({ isOpen, onClose, urlItem, onUpdated }) => {
  const [originalUrl, setOriginalUrl] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [expiresAt, setExpiresAt] = useState('');
  const [maxClicks, setMaxClicks] = useState('');
  const [hasPassword, setHasPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !urlItem) return;
    setOriginalUrl(urlItem.originalUrl || '');
    setIsActive(urlItem.isActive !== false);

    // Format ISO string to local datetime-local string YYYY-MM-DDTHH:mm
    if (urlItem.expiresAt) {
      const d = new Date(urlItem.expiresAt);
      if (!isNaN(d.getTime())) {
        const offset = d.getTimezoneOffset();
        const local = new Date(d.getTime() - offset * 60000);
        setExpiresAt(local.toISOString().slice(0, 16));
      } else {
        setExpiresAt('');
      }
    } else {
      setExpiresAt('');
    }

    setMaxClicks(urlItem.maxClicks ? String(urlItem.maxClicks) : '');
    setHasPassword(Boolean(urlItem.isPasswordProtected));
    setPassword('');
    setTags(Array.isArray(urlItem.tags) ? urlItem.tags.join(', ') : '');
    setError('');
  }, [isOpen, urlItem]);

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

  if (!isOpen || !urlItem) return null;

  const handleApplyPreset = (hours) => {
    const d = new Date();
    d.setHours(d.getHours() + hours);
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    setExpiresAt(local.toISOString().slice(0, 16));
  };

  const parsedTags = tags.trim()
    ? tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
    : [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!originalUrl.trim()) {
      setError('Please provide a valid destination URL.');
      return;
    }

    setLoading(true);
    setError('');

    const payload = {
      originalUrl: originalUrl.trim(),
      isActive,
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      maxClicks: maxClicks ? parseInt(maxClicks, 10) : null,
      tags: parsedTags,
    };

    if (hasPassword) {
      if (password) {
        payload.password = password;
      }
      // If hasPassword was already true and user left password empty, keep existing password
    } else {
      // User turned off password protection
      payload.password = '';
    }

    const res = await updateUrl(urlItem.id || urlItem.shortCode, payload);
    setLoading(false);

    if (res.success) {
      if (onUpdated) onUpdated(res.data);
      onClose();
    } else {
      setError(res.error || 'Failed to update URL settings.');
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
          maxWidth: '520px',
          maxHeight: '90vh',
          overflowY: 'auto',
          backgroundColor: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)',
          padding: '1.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span className="mono-label" style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              EDIT LINK SETTINGS
            </span>
            <h2
              className="mono-label"
              style={{ fontSize: '1.1rem', margin: '0.15rem 0 0 0', color: 'var(--accent)' }}
            >
              /{urlItem.shortCode}
            </h2>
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

        {error && (
          <div
            style={{
              padding: '0.75rem 1rem',
              backgroundColor: 'rgba(239, 68, 68, 0.1)',
              border: '1px solid var(--error)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--error)',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          {/* Target URL */}
          <div>
            <label
              className="mono-label"
              style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.4rem' }}
            >
              DESTINATION TARGET URL
            </label>
            <Input
              type="text"
              value={originalUrl}
              onChange={(e) => setOriginalUrl(e.target.value)}
              placeholder="https://example.com/my-page"
              required
            />
          </div>

          {/* Active / Paused Toggle */}
          <div
            style={{
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              {isActive ? (
                <div style={{ width: '28px', height: '28px', borderRadius: '4px', backgroundColor: 'var(--success-bg)', border: '1px solid var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
                  <Play size={14} />
                </div>
              ) : (
                <div style={{ width: '28px', height: '28px', borderRadius: '4px', backgroundColor: 'rgba(245, 158, 11, 0.15)', border: '1px solid #F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#F59E0B' }}>
                  <Pause size={14} />
                </div>
              )}
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>
                  {isActive ? 'STATUS: ACTIVE' : 'STATUS: PAUSED'}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  {isActive ? 'Link redirects traffic normally.' : 'Redirection temporarily disabled.'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsActive(!isActive)}
              style={{
                padding: '0.4rem 0.75rem',
                backgroundColor: isActive ? 'var(--surface-dark)' : 'var(--accent)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: isActive ? 'var(--text-secondary)' : '#FFFFFF',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.75rem',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              {isActive ? 'PAUSE LINK' : 'RESUME LINK'}
            </button>
          </div>

          {/* Tags */}
          <div
            style={{
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
              <Tag size={16} color="var(--accent)" />
              <span className="mono-label" style={{ fontSize: '0.8rem', fontWeight: '700' }}>
                TAGS (OPTIONAL)
              </span>
            </div>

            <input
              type="text"
              placeholder="marketing, blog, promo (comma-separated)"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              style={{
                padding: '0.45rem 0.75rem',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                outline: 'none',
                boxSizing: 'border-box',
                width: '100%',
              }}
            />

            {parsedTags.length > 0 && (
              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {parsedTags.map((tag, i) => (
                  <span
                    key={i}
                    style={{
                      fontSize: '0.7rem',
                      fontFamily: 'var(--font-mono)',
                      padding: '2px 7px',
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
          </div>

          {/* Expiration Settings */}
          <div
            style={{
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
              <Clock size={16} color="var(--accent)" />
              <span className="mono-label" style={{ fontSize: '0.8rem', fontWeight: '700' }}>
                EXPIRATION DATE (OPTIONAL)
              </span>
            </div>

            <input
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
              style={{
                padding: '0.45rem 0.75rem',
                backgroundColor: 'var(--surface)',
                border: '1px solid var(--border-light)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                outline: 'none',
              }}
            />

            {/* Quick Presets */}
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleApplyPreset(24)}
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'var(--surface-dark)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                +24 Hours
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset(168)}
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'var(--surface-dark)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                +7 Days
              </button>
              <button
                type="button"
                onClick={() => handleApplyPreset(720)}
                style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'var(--surface-dark)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
              >
                +30 Days
              </button>
              {expiresAt && (
                <button
                  type="button"
                  onClick={() => setExpiresAt('')}
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'transparent', border: '1px solid var(--error)', color: 'var(--error)', cursor: 'pointer' }}
                >
                  Clear Expiry
                </button>
              )}
            </div>
          </div>

          {/* Click Limit */}
          <div
            style={{
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
              <Target size={16} color="var(--accent)" />
              <span className="mono-label" style={{ fontSize: '0.8rem', fontWeight: '700' }}>
                CLICK LIMIT CAP (OPTIONAL)
              </span>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
              <input
                type="number"
                min="1"
                placeholder="e.g. 100 visits"
                value={maxClicks}
                onChange={(e) => setMaxClicks(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.45rem 0.75rem',
                  backgroundColor: 'var(--surface)',
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  outline: 'none',
                }}
              />
              {maxClicks && (
                <button
                  type="button"
                  onClick={() => setMaxClicks('')}
                  style={{ padding: '0.45rem 0.75rem', fontSize: '0.75rem', fontFamily: 'var(--font-mono)', borderRadius: 'var(--radius-sm)', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  No Limit
                </button>
              )}
            </div>
            <span style={{ fontSize: '0.725rem', color: 'var(--text-muted)' }}>
              Current clicks: {urlItem.clicks || 0}
            </span>
          </div>

          {/* Password Protection */}
          <div
            style={{
              padding: '0.85rem 1rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.6rem',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                <Lock size={16} color="var(--accent)" />
                <span className="mono-label" style={{ fontSize: '0.8rem', fontWeight: '700' }}>
                  PASSWORD PROTECTION
                </span>
              </div>

              <input
                type="checkbox"
                checked={hasPassword}
                onChange={(e) => {
                  setHasPassword(e.target.checked);
                  if (!e.target.checked) setPassword('');
                }}
                id="editPasswordCheck"
                style={{ cursor: 'pointer' }}
              />
            </div>

            {hasPassword && (
              <div style={{ marginTop: '0.35rem' }}>
                <input
                  type="password"
                  placeholder={urlItem.isPasswordProtected ? 'Enter new passcode (or leave blank to keep current)' : 'Set link passcode'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '0.45rem 0.75rem',
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    outline: 'none',
                    boxSizing: 'border-box',
                  }}
                />
              </div>
            )}
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
            <Button variant="secondary" size="sm" type="button" onClick={onClose}>
              CANCEL
            </Button>
            <Button variant="primary" size="sm" type="submit" loading={loading} icon={Save}>
              SAVE CHANGES
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUrlModal;
