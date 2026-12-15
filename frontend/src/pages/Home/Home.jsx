import React, { useState } from 'react';
import { Zap, BarChart2, ShieldCheck, AlertTriangle, RefreshCw } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import URLInput from '../../components/url/URLInput';
import ShortUrlCard from '../../components/url/ShortUrlCard';
import ErrorMessage from '../../components/common/ErrorMessage';
import Button from '../../components/common/Button';
import { shortenUrl } from '../../services/api';

const Home = () => {
  const [loading, setLoading] = useState(false);
  const [shortResult, setShortResult] = useState(null);
  const [apiError, setApiError] = useState('');
  const [isDuplicate, setIsDuplicate] = useState(false);
  const [lastShortenParams, setLastShortenParams] = useState(null);

  const handleShorten = async (longUrl, customCode = null, options = {}) => {
    setLoading(true);
    setApiError('');
    setShortResult(null);
    setIsDuplicate(false);
    setLastShortenParams({ longUrl, customCode, options });

    const res = await shortenUrl(longUrl, customCode, options);
    setLoading(false);

    if (res.success) {
      setShortResult(res.data);
    } else if (res.duplicate) {
      setIsDuplicate(true);
      setShortResult(res.existing);
    } else {
      setApiError(res.error || 'Failed to shorten URL. Please try again.');
    }
  };

  const handleForceCreate = async () => {
    if (!lastShortenParams) return;
    const { longUrl, customCode, options } = lastShortenParams;
    setLoading(true);
    setIsDuplicate(false);
    setShortResult(null);
    setApiError('');

    const res = await shortenUrl(longUrl, customCode, { ...options, forceCreate: true });
    setLoading(false);

    if (res.success) {
      setShortResult(res.data);
    } else {
      setApiError(res.error || 'Failed to shorten URL. Please try again.');
    }
  };

  const featureCards = [
    {
      title: 'FAST REDIRECTS',
      desc: 'Sub-millisecond latency edge routing with high availability infrastructure.',
      icon: Zap,
    },
    {
      title: 'CLICK ANALYTICS',
      desc: 'Real-time traffic breakdown by referral channel, geographic location, and timestamps.',
      icon: BarChart2,
    },
    {
      title: 'EASY MANAGEMENT',
      desc: 'Full user control over links, instant custom alias creation, and clean deletion modal.',
      icon: ShieldCheck,
    },
  ];

  return (
    <PageContainer>
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '2.5rem',
          maxWidth: '780px',
          margin: '1.5rem auto 0 auto',
        }}
      >
        {/* Hero Banner Section */}
        <div style={{ textAlign: 'center', maxWidth: '640px' }}>
          <div
            className="mono-label"
            style={{
              display: 'inline-block',
              fontSize: '0.75rem',
              backgroundColor: 'var(--accent-light)',
              color: 'var(--accent-text)',
              padding: '4px 10px',
              borderRadius: 'var(--radius-pill)',
              border: '1px solid var(--accent)',
              marginBottom: '1rem',
            }}
          >
            MERN READY URL ENGINE
          </div>

          <h1
            style={{
              fontFamily: 'var(--font-sans)',
              fontSize: 'clamp(2.2rem, 5vw, 3.4rem)',
              fontWeight: '800',
              lineHeight: '1.1',
              color: 'var(--text-inverse)',
              letterSpacing: '-0.02em',
            }}
          >
            Shorten your links,<br />
            <span style={{ color: 'var(--accent)' }}>snap to it.</span>
          </h1>

          <p
            style={{
              fontSize: '1rem',
              color: 'var(--text-inverse-muted)',
              marginTop: '1rem',
              lineHeight: '1.6',
            }}
          >
            Create trackable, high-performance short URLs instantly. Manage your links and view detailed analytics in a snap.
          </p>
        </div>

        {/* URL Input Form Card */}
        <div style={{ width: '100%' }}>
          <URLInput onShorten={handleShorten} loading={loading} />

          {apiError && <ErrorMessage message={apiError} />}

          {/* Duplicate URL Warning Banner */}
          {isDuplicate && shortResult && (
            <div
              style={{
                marginTop: '1rem',
                padding: '0.85rem 1.25rem',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                border: '1px solid rgba(245, 158, 11, 0.5)',
                borderRadius: 'var(--radius-sm)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '0.75rem',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <AlertTriangle size={16} color="#F59E0B" />
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    fontWeight: '700',
                    color: '#F59E0B',
                  }}
                >
                  ALREADY SHORTENED — showing your existing link
                </span>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={handleForceCreate}
                loading={loading}
                icon={RefreshCw}
              >
                CREATE NEW ANYWAY
              </Button>
            </div>
          )}

          {/* Short URL Result Presentation Card */}
          {shortResult && <ShortUrlCard shortUrlData={shortResult} />}
        </div>

        {/* Feature Cards Section */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '1.25rem',
            width: '100%',
            marginTop: '1rem',
          }}
        >
          {featureCards.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="precision-card"
                style={{
                  padding: '1.25rem',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.65rem',
                  backgroundColor: 'var(--surface)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--accent)' }}>
                  <Icon size={18} />
                  <span className="mono-label" style={{ fontSize: '0.75rem', color: 'var(--text-primary)' }}>
                    {feat.title}
                  </span>
                </div>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: '1.45' }}>
                  {feat.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </PageContainer>
  );
};

export default Home;
