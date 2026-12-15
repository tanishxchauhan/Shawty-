import React from 'react';
import { Globe, Mail, Share2, Compass } from 'lucide-react';

const SourceList = ({ sources = [], title = 'TOP TRAFFIC SOURCES' }) => {
  const getSourceIcon = (name) => {
    const lower = name.toLowerCase();
    if (lower.includes('twitter') || lower.includes('x') || lower.includes('share')) return Share2;
    if (lower.includes('newsletter') || lower.includes('email')) return Mail;
    if (lower.includes('organic') || lower.includes('search')) return Compass;
    return Globe;
  };

  return (
    <div
      className="precision-card"
      style={{
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        backgroundColor: 'var(--surface)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h3 className="mono-label" style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
          {title}
        </h3>
        <span className="mono-label" style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
          DISTRIBUTION
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {sources.map((source, index) => {
          const Icon = getSourceIcon(source.name);
          return (
            <div key={index} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)' }}>
                  <div
                    style={{
                      width: '24px',
                      height: '24px',
                      borderRadius: 'var(--radius-sm)',
                      backgroundColor: 'var(--surface-secondary)',
                      border: '1px solid var(--border-light)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: 'var(--accent)',
                    }}
                  >
                    <Icon size={13} />
                  </div>
                  <span style={{ fontWeight: '600' }}>{source.name}</span>
                </div>

                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontWeight: '700',
                    color: 'var(--accent)',
                  }}
                >
                  {source.percentage}%
                </span>
              </div>

              {/* Progress bar */}
              <div
                style={{
                  height: '6px',
                  width: '100%',
                  backgroundColor: 'var(--surface-secondary)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '3px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${source.percentage}%`,
                    backgroundColor: 'var(--accent)',
                    borderRadius: '3px',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default SourceList;
