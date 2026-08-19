import React from 'react';

const LoadingSpinner = ({ size = 'md', color = 'var(--accent)' }) => {
  const getDimension = () => {
    switch (size) {
      case 'sm': return 14;
      case 'lg': return 32;
      default: return 20;
    }
  };

  const dim = getDimension();

  return (
    <svg
      width={dim}
      height={dim}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{
        animation: 'spin 0.8s linear infinite',
        display: 'inline-block',
      }}
    >
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
};

export default LoadingSpinner;
