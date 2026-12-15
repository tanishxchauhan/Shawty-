import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  MousePointerClick,
  ArrowLeft,
  ExternalLink,
  Link2,
  TrendingUp,
  Sparkles,
  BarChart3,
  RefreshCw,
  Search,
  Plus,
  Activity,
  QrCode as QrIcon,
} from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import AnalyticsCard from '../../components/analytics/AnalyticsCard';
import ClickChart from '../../components/analytics/ClickChart';
import SourceList from '../../components/analytics/SourceList';
import UrlInfoCard from '../../components/analytics/UrlInfoCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import CopyButton from '../../components/common/CopyButton';
import Button from '../../components/common/Button';
import EmptyState from '../../components/common/EmptyState';
import QrCodeModal from '../../components/common/QrCodeModal';
import { getUrlAnalytics, getOverviewAnalytics, getMyUrls } from '../../services/api';
import { formatDate } from '../../utils/formatDate';

const Analytics = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const isDetailMode = Boolean(id);

  // States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detailData, setDetailData] = useState(null);
  const [overviewData, setOverviewData] = useState(null);
  const [userUrls, setUserUrls] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedUrlForQr, setSelectedUrlForQr] = useState(null);

  // Fetch URL options list for dropdown switcher
  const fetchUrlOptions = async () => {
    const res = await getMyUrls();
    if (res.success && Array.isArray(res.data)) {
      setUserUrls(res.data);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');

    if (isDetailMode) {
      // Single URL Detailed Analytics
      const res = await getUrlAnalytics(id);
      setLoading(false);
      if (res.success) {
        setDetailData(res.data);
      } else {
        setError(res.error || 'Failed to load link analytics.');
      }
    } else {
      // User-wide Overview Analytics
      const res = await getOverviewAnalytics();
      setLoading(false);
      if (res.success) {
        setOverviewData(res.data);
        if (res.data?.urls && Array.isArray(res.data.urls)) {
          setUserUrls(res.data.urls);
        }
      } else {
        setError(res.error || 'Failed to load analytics overview.');
      }
    }
  }, [id, isDetailMode]);

  useEffect(() => {
    loadData();
    fetchUrlOptions();
  }, [loadData]);

  // Filter links in overview table
  const displayedUrls = (overviewData?.urls || userUrls || []).filter((item) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.shortCode?.toLowerCase().includes(q) ||
      item.shortUrl?.toLowerCase().includes(q) ||
      item.originalUrl?.toLowerCase().includes(q)
    );
  });

  return (
    <PageContainer>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* ================= HEADER SECTION ================= */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
            {isDetailMode && (
              <button
                type="button"
                onClick={() => navigate('/analytics')}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.45rem 0.85rem',
                  backgroundColor: 'var(--surface-dark)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-inverse)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  fontWeight: '700',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                <ArrowLeft size={14} />
                <span>ALL ANALYTICS</span>
              </button>
            )}

            <div>
              <div
                className="mono-label"
                style={{
                  fontSize: '0.7rem',
                  color: 'var(--text-inverse-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem',
                }}
              >
                <Activity size={12} color="var(--accent)" />
                {isDetailMode ? 'LINK DETAILED PERFORMANCE' : 'ANALYTICS & TRAFFIC DASHBOARD'}
              </div>
              <h1
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '1.6rem',
                  fontWeight: '800',
                  color: 'var(--text-inverse)',
                  margin: '0.15rem 0 0 0',
                  letterSpacing: '0.02em',
                }}
              >
                {isDetailMode
                  ? detailData?.shortUrl || `snapurl.co/${id}`
                  : 'ANALYTICS OVERVIEW'}
              </h1>
            </div>
          </div>

          {/* Quick Actions & URL Switcher Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            {/* Quick URL Switcher Dropdown */}
            {userUrls.length > 0 && (
              <select
                aria-label="Select link to inspect"
                value={id || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val) {
                    navigate(`/analytics/${val}`);
                  } else {
                    navigate('/analytics');
                  }
                }}
                style={{
                  padding: '0.45rem 0.75rem',
                  backgroundColor: 'var(--surface-dark)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-sm)',
                  color: 'var(--text-inverse)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.8rem',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="">📊 All Links Overview</option>
                {userUrls.map((u) => (
                  <option key={u.id || u.shortCode} value={u.shortCode || u.id}>
                    /{u.shortCode} ({u.clicks || 0} clicks)
                  </option>
                ))}
              </select>
            )}

            <Button
              variant="secondary"
              size="sm"
              onClick={loadData}
              icon={RefreshCw}
              title="Refresh Analytics"
            >
              REFRESH
            </Button>

            {isDetailMode && detailData && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setSelectedUrlForQr({
                      shortUrl: detailData.shortUrl,
                      shortCode: detailData.shortCode,
                    });
                    setQrModalOpen(true);
                  }}
                  icon={QrIcon}
                  title="Generate QR code"
                >
                  QR CODE
                </Button>
                <CopyButton text={detailData.shortUrl} />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => window.open(detailData.shortUrl, '_blank', 'noopener,noreferrer')}
                  icon={ExternalLink}
                >
                  OPEN LINK
                </Button>
              </>
            )}

            {!isDetailMode && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate('/')}
                icon={Plus}
              >
                SHORTEN URL
              </Button>
            )}
          </div>
        </div>

        {/* ================= LOADING & ERROR STATES ================= */}
        {loading ? (
          <div
            style={{
              padding: '5rem 0',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '1rem',
            }}
          >
            <LoadingSpinner size="lg" />
            <span className="mono-label" style={{ color: 'var(--text-inverse-muted)' }}>
              COMPUTING REAL-TIME ANALYTICS...
            </span>
          </div>
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadData} />
        ) : isDetailMode && detailData ? (
          /* ================= SINGLE URL DETAILED VIEW ================= */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {/* Total Clicks High-Precision Card */}
            <AnalyticsCard
              title="TOTAL CLICKS"
              value={detailData.clicks}
              growth={detailData.clicksGrowth}
              icon={MousePointerClick}
            />

            {/* Target URL & Timestamps Metadata Card */}
            <UrlInfoCard urlData={detailData} />

            {/* Visual Dashboard Grid: Chart, Traffic Sources & Device Breakdown */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                gap: '1.5rem',
                alignItems: 'start',
              }}
            >
              <ClickChart data={detailData.clickHistory} />
              <SourceList sources={detailData.sources} />
              {detailData.deviceBreakdown && detailData.deviceBreakdown.length > 0 && (
                <SourceList sources={detailData.deviceBreakdown} title="DEVICE BREAKDOWN" />
              )}
            </div>
          </div>
        ) : overviewData ? (
          /* ================= OVERVIEW DASHBOARD VIEW ================= */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            {/* 4 Summary KPI Metric Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1rem',
              }}
            >
              <AnalyticsCard
                title="TOTAL CLICKS"
                value={overviewData.totalClicks || 0}
                growth={overviewData.clicksGrowth || '+0% this week'}
                icon={MousePointerClick}
              />
              <AnalyticsCard
                title="ACTIVE SHORT LINKS"
                value={overviewData.totalUrls || 0}
                icon={Link2}
              />
              <AnalyticsCard
                title="AVG CLICKS / LINK"
                value={overviewData.avgClicks || 0}
                icon={TrendingUp}
              />
              <AnalyticsCard
                title="TOP PERFORMING LINK"
                value={overviewData.topUrl ? `/${overviewData.topUrl.shortCode}` : 'None'}
                growth={overviewData.topUrl ? `${overviewData.topUrl.clicks} clicks` : null}
                icon={Sparkles}
              />
            </div>

            {/* Check if user has zero links */}
            {overviewData.totalUrls === 0 ? (
              <EmptyState
                title="No Shortened Links Yet"
                description="Shorten your first URL to start collecting real-time click analytics and traffic sources."
                actionText="CREATE FIRST LINK"
                onAction={() => navigate('/')}
                icon={BarChart3}
              />
            ) : (
              <>
                {/* Aggregate Charts Grid: 7-Day Click Activity & Referral Distribution */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
                    gap: '1.5rem',
                    alignItems: 'start',
                  }}
                >
                  <ClickChart data={overviewData.clickHistory} />
                  <SourceList sources={overviewData.sources} />
                </div>

                {/* Per-Link Performance Breakdown Table */}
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
                  {/* Table Header with Search */}
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '1rem',
                    }}
                  >
                    <div>
                      <h3
                        className="mono-label"
                        style={{ fontSize: '0.95rem', color: 'var(--text-primary)', margin: 0 }}
                      >
                        PERFORMANCE BY LINK
                      </h3>
                      <p
                        style={{
                          fontSize: '0.8rem',
                          color: 'var(--text-secondary)',
                          margin: '0.2rem 0 0 0',
                        }}
                      >
                        Compare engagement and click shares across your shortened links.
                      </p>
                    </div>

                    <div
                      style={{
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        minWidth: '220px',
                      }}
                    >
                      <Search
                        size={15}
                        style={{
                          position: 'absolute',
                          left: '0.75rem',
                          color: 'var(--text-muted)',
                        }}
                      />
                      <input
                        type="text"
                        placeholder="Search link or code..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.45rem 0.75rem 0.45rem 2.2rem',
                          backgroundColor: 'var(--surface-secondary)',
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

                  {/* Links List / Table */}
                  <div style={{ overflowX: 'auto' }}>
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        textAlign: 'left',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '0.825rem',
                      }}
                    >
                      <thead>
                        <tr
                          style={{
                            borderBottom: '1px solid var(--border-light)',
                            color: 'var(--text-muted)',
                            fontSize: '0.75rem',
                          }}
                        >
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: '700' }}>SHORT URL</th>
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: '700' }}>ORIGINAL TARGET</th>
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: '700' }}>CLICKS</th>
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: '700' }}>SHARE</th>
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: '700' }}>CREATED</th>
                          <th style={{ padding: '0.75rem 0.5rem', fontWeight: '700', textAlign: 'right' }}>
                            ACTIONS
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {displayedUrls.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              style={{
                                padding: '2rem',
                                textAlign: 'center',
                                color: 'var(--text-muted)',
                              }}
                            >
                              No matching links found.
                            </td>
                          </tr>
                        ) : (
                          displayedUrls.map((item) => {
                            const totalClicks = overviewData.totalClicks || 1;
                            const share = Math.round(((item.clicks || 0) / totalClicks) * 100);

                            return (
                              <tr
                                key={item.id || item.shortCode}
                                style={{
                                  borderBottom: '1px solid var(--border-light)',
                                  transition: 'background-color 0.15s ease',
                                }}
                              >
                                <td style={{ padding: '0.85rem 0.5rem', fontWeight: '700' }}>
                                  <button
                                    type="button"
                                    onClick={() => navigate(`/analytics/${item.shortCode || item.id}`)}
                                    style={{
                                      background: 'none',
                                      border: 'none',
                                      padding: 0,
                                      color: 'var(--accent)',
                                      fontFamily: 'inherit',
                                      fontSize: 'inherit',
                                      fontWeight: '700',
                                      cursor: 'pointer',
                                      textDecoration: 'underline',
                                      textAlign: 'left',
                                    }}
                                    title="Inspect detailed analytics"
                                  >
                                    /{item.shortCode}
                                  </button>
                                </td>

                                <td
                                  style={{
                                    padding: '0.85rem 0.5rem',
                                    color: 'var(--text-secondary)',
                                    maxWidth: '260px',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                  title={item.originalUrl}
                                >
                                  {item.originalUrl}
                                </td>

                                <td style={{ padding: '0.85rem 0.5rem' }}>
                                  <span
                                    style={{
                                      display: 'inline-block',
                                      padding: '2px 8px',
                                      borderRadius: 'var(--radius-sm)',
                                      backgroundColor: 'var(--surface-secondary)',
                                      border: '1px solid var(--border-light)',
                                      fontWeight: '700',
                                      color: 'var(--text-primary)',
                                    }}
                                  >
                                    {(item.clicks || 0).toLocaleString()}
                                  </span>
                                </td>

                                <td style={{ padding: '0.85rem 0.5rem', minWidth: '120px' }}>
                                  <div
                                    style={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: '0.5rem',
                                    }}
                                  >
                                    <div
                                      style={{
                                        flex: 1,
                                        height: '6px',
                                        backgroundColor: 'var(--surface-secondary)',
                                        borderRadius: '3px',
                                        overflow: 'hidden',
                                      }}
                                    >
                                      <div
                                        style={{
                                          width: `${Math.min(100, share)}%`,
                                          height: '100%',
                                          backgroundColor: 'var(--accent)',
                                          borderRadius: '3px',
                                        }}
                                      />
                                    </div>
                                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: '32px' }}>
                                      {share}%
                                    </span>
                                  </div>
                                </td>

                                <td style={{ padding: '0.85rem 0.5rem', color: 'var(--text-muted)' }}>
                                  {formatDate(item.createdAt)}
                                </td>

                                <td style={{ padding: '0.85rem 0.5rem', textAlign: 'right' }}>
                                  <div
                                    style={{
                                      display: 'inline-flex',
                                      alignItems: 'center',
                                      gap: '0.35rem',
                                    }}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setSelectedUrlForQr(item);
                                        setQrModalOpen(true);
                                      }}
                                      style={{
                                        padding: '0.35rem 0.5rem',
                                        backgroundColor: 'var(--surface-secondary)',
                                        border: '1px solid var(--border-card)',
                                        borderRadius: 'var(--radius-sm)',
                                        color: 'var(--accent)',
                                        cursor: 'pointer',
                                      }}
                                      title="Get QR code"
                                    >
                                      <QrIcon size={13} />
                                    </button>
                                    <CopyButton text={item.shortUrl} size="sm" />
                                    <button
                                      type="button"
                                      onClick={() => window.open(item.shortUrl, '_blank', 'noopener,noreferrer')}
                                      style={{
                                        padding: '0.35rem 0.5rem',
                                        backgroundColor: 'var(--surface-secondary)',
                                        border: '1px solid var(--border-card)',
                                        borderRadius: 'var(--radius-sm)',
                                        color: 'var(--text-primary)',
                                        cursor: 'pointer',
                                      }}
                                      title="Open in new tab"
                                    >
                                      <ExternalLink size={13} />
                                    </button>
                                    <Button
                                      variant="secondary"
                                      size="sm"
                                      onClick={() => navigate(`/analytics/${item.shortCode || item.id}`)}
                                      icon={BarChart3}
                                    >
                                      DETAILS
                                    </Button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : null}

        {/* QR Code Modal */}
        {selectedUrlForQr && (
          <QrCodeModal
            isOpen={qrModalOpen}
            onClose={() => {
              setQrModalOpen(false);
              setSelectedUrlForQr(null);
            }}
            shortUrl={selectedUrlForQr.shortUrl}
            shortCode={selectedUrlForQr.shortCode}
          />
        )}
      </div>
    </PageContainer>
  );
};

export default Analytics;
