import React from 'react';

const Footer = () => {
  return (
    <footer
      style={{
        borderTop: '1px solid var(--border)',
        padding: '2rem 1.5rem',
        marginTop: 'auto',
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
          fontSize: '0.8rem',
          fontFamily: 'var(--font-mono)',
          color: 'var(--text-inverse-muted)',
        }}
      >
        <div>
          <span>© {new Date().getFullYear()} SHAWTY PRECISION URL SHORTENER & ANALYTICS.</span>
        </div>

        <div style={{ display: 'flex', gap: '1.5rem' }}>
          <span>STATUS: ONLINE</span>
          <span>API: v1.0</span>
          <span>MERN READY</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
