import React, { useState } from 'react';
import { Link, Sparkles, ChevronDown, ChevronUp, Clock, Lock, Target, Tag } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import ErrorMessage from '../common/ErrorMessage';
import { isValidUrl } from '../../utils/validation';

const URLInput = ({ onShorten, loading = false }) => {
  const [url, setUrl] = useState('');
  const [customCode, setCustomCode] = useState('');
  const [tags, setTags] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [expiresAt, setExpiresAt] = useState('');
  const [maxClicks, setMaxClicks] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleApplyPreset = (hours) => {
    const d = new Date();
    d.setHours(d.getHours() + hours);
    const offset = d.getTimezoneOffset();
    const local = new Date(d.getTime() - offset * 60000);
    setExpiresAt(local.toISOString().slice(0, 16));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmed = url.trim();

    if (!trimmed) {
      setError('Please enter a destination URL.');
      return;
    }

    if (!isValidUrl(trimmed)) {
      setError('Please enter a valid URL (e.g. https://example.com).');
      return;
    }

    if (customCode.trim() && !/^[a-zA-Z0-9-_]{3,20}$/.test(customCode.trim())) {
      setError('Custom alias must be 3-20 alphanumeric characters or hyphens.');
      return;
    }

    const parsedTags = tags.trim()
      ? tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
      : [];

    const options = {
      expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
      maxClicks: maxClicks ? parseInt(maxClicks, 10) : null,
      password: password.trim() ? password.trim() : null,
      tags: parsedTags,
    };

    onShorten(trimmed, customCode.trim() || null, options);
  };

  const hasActiveAdvanced = Boolean(expiresAt || maxClicks || password);

  return (
    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
      <div
        className="precision-card"
        style={{
          padding: '1.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          backgroundColor: 'var(--surface)',
        }}
      >
        {/* Main URL Input */}
        <Input
          label="DESTINATION URL"
          badgeTag="01"
          placeholder="Paste your long URL here (e.g. https://example.com/very-long-link...)"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError('');
          }}
          disabled={loading}
          icon={Link}
        />

        {/* Custom Alias Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono-label" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              CUSTOM ALIAS (OPTIONAL)
            </span>
            <span className="mono-label" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              02
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              padding: '0 0.85rem',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                marginRight: '0.25rem',
              }}
            >
              /
            </span>
            <input
              type="text"
              placeholder="my-custom-link"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
              disabled={loading}
              style={{
                flex: 1,
                padding: '0.65rem 0',
                background: 'transparent',
                border: 'none',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.85rem',
                outline: 'none',
              }}
            />
            <Tag size={15} color="var(--text-muted)" />
          </div>
        </div>

        {/* Tags Input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="mono-label" style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              TAGS (OPTIONAL)
            </span>
            <span className="mono-label" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
              03
            </span>
          </div>

          <input
            type="text"
            placeholder="marketing, blog, promo (comma-separated)"
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            disabled={loading}
            style={{
              width: '100%',
              padding: '0.65rem 0.85rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
              fontSize: '0.85rem',
              outline: 'none',
              boxSizing: 'border-box',
            }}
          />

          {/* Live tag preview */}
          {tags.trim() && (
            <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap', marginTop: '0.1rem' }}>
              {tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean).map((tag, i) => (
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

        {/* Advanced Security & Options Toggle */}
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          style={{
            background: 'none',
            border: 'none',
            color: 'var(--accent)',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.8rem',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0.5rem 0',
            width: '100%',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span>ADVANCED OPTIONS (EXPIRATION, LIMITS, PASSWORD)</span>
            {hasActiveAdvanced && (
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--accent)',
                  display: 'inline-block',
                }}
              />
            )}
          </div>
          {showAdvanced ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        </button>

        {/* Collapsible Advanced Options Panel */}
        {showAdvanced && (
          <div
            style={{
              padding: '1.25rem',
              backgroundColor: 'var(--surface-secondary)',
              border: '1px solid var(--border-light)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.25rem',
            }}
          >
            {/* Expiration Settings */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)' }}>
                <Clock size={15} color="var(--accent)" />
                <span className="mono-label" style={{ fontSize: '0.75rem', fontWeight: '700' }}>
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

              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(24)}
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  +24 Hours
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(168)}
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  +7 Days
                </button>
                <button
                  type="button"
                  onClick={() => handleApplyPreset(720)}
                  style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  +30 Days
                </button>
                {expiresAt && (
                  <button
                    type="button"
                    onClick={() => setExpiresAt('')}
                    style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', fontFamily: 'var(--font-mono)', borderRadius: '3px', background: 'transparent', border: '1px solid var(--error)', color: 'var(--error)', cursor: 'pointer' }}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Max Clicks Limit */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)' }}>
                <Target size={15} color="var(--accent)" />
                <span className="mono-label" style={{ fontSize: '0.75rem', fontWeight: '700' }}>
                  MAXIMUM CLICKS CAP (OPTIONAL)
                </span>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  min="1"
                  placeholder="e.g. 50 (link expires after 50 visits)"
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
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Password Protection */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', color: 'var(--text-primary)' }}>
                <Lock size={15} color="var(--accent)" />
                <span className="mono-label" style={{ fontSize: '0.75rem', fontWeight: '700' }}>
                  PASSWORD PROTECTION (OPTIONAL)
                </span>
              </div>

              <input
                type="password"
                placeholder="Set secret passcode required to visit link"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
            </div>
          </div>
        )}

        {error && <ErrorMessage message={error} />}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          icon={Sparkles}
        >
          {loading ? 'SHORTENING...' : 'SHORTEN URL'}
        </Button>
      </div>
    </form>
  );
};

export default URLInput;
