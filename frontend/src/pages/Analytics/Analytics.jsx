import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MousePointerClick, ArrowLeft, ExternalLink } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import AnalyticsCard from '../../components/analytics/AnalyticsCard';
import ClickChart from '../../components/analytics/ClickChart';
import SourceList from '../../components/analytics/SourceList';
import UrlInfoCard from '../../components/analytics/UrlInfoCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import CopyButton from '../../components/common/CopyButton';
import Button from '../../components/common/Button';
import { getUrlAnalytics } from '../../services/api';

const Analytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchAnalytics = async () => {
    setLoading(true);
    setError('');
    const res = await getUrlAnalytics(id);
    setLoading(false);

    if (res.success) {
      setAnalyticsData(res.data);
    } else {
      setError(res.error || 'Failed to load analytics.');
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [id]);

  return (
    <PageContainer>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* Top Header Navigation & Action */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <button
              onClick={() => navigate('/my-urls')}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: 'var(--surface-dark)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--text-inverse)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.8rem',
                fontWeight: '700',
                cursor: 'pointer',
              }}
            >
              <ArrowLeft size={14} />
              <span>BACK TO URLS</span>
            </button>

            <div>
              <div className="mono-label" style={{ fontSize: '0.7rem', color: 'var(--text-inverse-muted)' }}>
                DETAIL ANALYTICS
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1.4rem',
                  fontWeight: '700',
                  color: 'var(--accent)',
                  margin: 0,
                  wordBreak: 'break-all',
                }}
              >
                {analyticsData?.shortUrl || `snapurl.co/${id}`}
              </h1>
            </div>
          </div>

          {analyticsData && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <CopyButton text={analyticsData.shortUrl} />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => window.open(analyticsData.shortUrl, '_blank', 'noopener,noreferrer')}
                icon={ExternalLink}
              >
                OPEN
              </Button>
            </div>
          )}
        </div>

        {/* Loading and Error States */}
        {loading ? (
          <div
            style={{
              padding: '4rem 0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem',
            }}
          >
            <LoadingSpinner size="lg" />
            <span className="mono-label" style={{ color: 'var(--text-inverse-muted)' }}>
              COMPUTING ANALYTICS...
            </span>
          </div>
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchAnalytics} />
        ) : analyticsData ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Key Statistic Card - Total Clicks Highlight */}
            <AnalyticsCard
              title="TOTAL CLICKS"
              value={analyticsData.clicks}
              growth={analyticsData.clicksGrowth}
              icon={MousePointerClick}
            />

            {/* Target URL & Metadata Info Card */}
            <UrlInfoCard urlData={analyticsData} />

            {/* Main Visual Dashboard Grid: Chart & Traffic Sources */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                gap: '1.5rem',
                alignItems: 'start',
              }}
            >
              {/* Click Statistics Chart */}
              <ClickChart data={analyticsData.clickHistory} />

              {/* Traffic Referral Sources */}
              <SourceList sources={analyticsData.sources} />
            </div>
          </div>
        ) : null}
      </div>
    </PageContainer>
  );
};

export default Analytics;
