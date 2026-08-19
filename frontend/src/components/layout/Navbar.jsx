import React, { useState } from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { Link2, Menu, X, LogOut, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import ThemeToggle from '../common/ThemeToggle';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Home', path: '/' },
    { label: 'My URLs', path: '/my-urls' },
    { label: 'Analytics', path: '/analytics/c8X2p' }, // Default analytics target ID
  ];

  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'var(--bg-primary)',
        borderBottom: '1px solid var(--border)',
        backdropFilter: 'blur(8px)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          padding: '0.85rem 1.5rem',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {/* Brand Logo */}
        <NavLink
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            textDecoration: 'none',
            color: 'var(--text-inverse)',
          }}
        >
          <div
            style={{
              width: '28px',
              height: '28px',
              backgroundColor: 'var(--accent)',
              borderRadius: 'var(--radius-sm)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#FFFFFF',
              border: '1px solid var(--border-card)',
            }}
          >
            <Link2 size={16} strokeWidth={2.5} />
          </div>
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontWeight: '800',
              fontSize: '1.15rem',
              letterSpacing: '0.05em',
              color: 'var(--text-inverse)',
            }}
          >
            SHAWTY<span style={{ color: 'var(--accent)' }}>_</span>
          </span>
        </NavLink>

        {/* Desktop Navigation Links */}
        <nav
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
          }}
          className="desktop-nav"
        >
          {navItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path.startsWith('/analytics') && location.pathname.startsWith('/analytics'));
            return (
              <NavLink
                key={item.path}
                to={item.path}
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                  padding: '0.4rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  color: isActive ? 'var(--accent-text)' : 'var(--text-inverse-muted)',
                  backgroundColor: isActive ? 'var(--accent-light)' : 'transparent',
                  border: isActive ? '1px solid var(--accent)' : '1px solid transparent',
                  transition: 'all 0.15s ease',
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                }}
              >
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Action Controls */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.75rem',
          }}
        >
          <ThemeToggle />

          {isAuthenticated ? (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.65rem',
                backgroundColor: 'var(--surface-dark)',
                border: '1px solid var(--border)',
                padding: '0.35rem 0.65rem',
                borderRadius: 'var(--radius-sm)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  color: 'var(--text-inverse)',
                  fontSize: '0.8rem',
                  fontFamily: 'var(--font-mono)',
                  fontWeight: '600',
                }}
              >
                <User size={14} color="var(--accent)" />
                <span>{user?.name || 'User'}</span>
              </div>

              <button
                onClick={handleLogout}
                style={{
                  color: 'var(--text-inverse-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  border: 'none',
                  background: 'none',
                }}
                title="Log out"
              >
                <LogOut size={15} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <NavLink
                to="/login"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  padding: '0.45rem 0.85rem',
                  color: 'var(--text-inverse)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  textTransform: 'uppercase',
                }}
              >
                LOG IN
              </NavLink>
              <NavLink
                to="/signup"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  padding: '0.45rem 0.85rem',
                  color: '#FFFFFF',
                  backgroundColor: 'var(--accent-btn)',
                  border: '1px solid var(--border-card)',
                  borderRadius: 'var(--radius-sm)',
                  textTransform: 'uppercase',
                }}
              >
                SIGN UP
              </NavLink>
            </div>
          )}

          {/* Mobile Hamburger Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-toggle"
            style={{
              color: 'var(--text-inverse)',
              cursor: 'pointer',
              padding: '0.4rem',
            }}
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          style={{
            backgroundColor: 'var(--surface-dark)',
            borderBottom: '1px solid var(--border)',
            padding: '1rem 1.5rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.75rem',
          }}
          className="mobile-menu-dropdown"
        >
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.9rem',
                fontWeight: '600',
                padding: '0.5rem 0.75rem',
                color: 'var(--text-inverse)',
                textTransform: 'uppercase',
              }}
            >
              {item.label}
            </NavLink>
          ))}
        </div>
      )}
    </header>
  );
};

export default Navbar;
