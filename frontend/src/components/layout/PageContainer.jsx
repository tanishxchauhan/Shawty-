import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

const PageContainer = ({ children, maxWidth = '1200px' }) => {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'var(--bg-primary)',
      }}
    >
      <Navbar />

      <main
        style={{
          flex: 1,
          width: '100%',
          maxWidth: maxWidth,
          margin: '0 auto',
          padding: '2rem 1.5rem 4rem 1.5rem',
        }}
      >
        {children}
      </main>

      <Footer />
    </div>
  );
};

export default PageContainer;
