import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Link2 } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import UrlTable from '../../components/url/UrlTable';
import DeleteUrlModal from '../../components/url/DeleteUrlModal';
import EditUrlModal from '../../components/url/EditUrlModal';
import QrCodeModal from '../../components/common/QrCodeModal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { getMyUrls, deleteUrl, toggleUrlStatus } from '../../services/api';

const STATUS_FILTERS = ['all', 'active', 'paused', 'expired'];

const MyUrls = () => {
  const navigate = useNavigate();

  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUrlForDelete, setSelectedUrlForDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Edit modal state
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedUrlForEdit, setSelectedUrlForEdit] = useState(null);

  // QR code modal state
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedUrlForQr, setSelectedUrlForQr] = useState(null);

  const fetchUrls = async () => {
    setLoading(true);
    setError('');
    const res = await getMyUrls();
    setLoading(false);

    if (res.success) {
      setUrls(res.data || []);
    } else {
      setError(res.error || 'Failed to load URLs.');
    }
  };

  useEffect(() => {
    fetchUrls();
  }, []);

  const handleOpenDeleteModal = (urlItem) => {
    setSelectedUrlForDelete(urlItem);
    setDeleteModalOpen(true);
  };

  const handleOpenEditModal = (urlItem) => {
    setSelectedUrlForEdit(urlItem);
    setEditModalOpen(true);
  };

  const handleOpenQrModal = (urlItem) => {
    setSelectedUrlForQr(urlItem);
    setQrModalOpen(true);
  };

  const handleToggleStatus = async (urlItem) => {
    const id = urlItem.id || urlItem.shortCode;
    const currentActive = urlItem.isActive !== false;

    // Optimistic UI update
    setUrls((prev) =>
      prev.map((u) => (u.id === id || u.shortCode === id ? { ...u, isActive: !currentActive } : u))
    );

    const res = await toggleUrlStatus(id);
    if (!res.success) {
      // Revert if failed
      setUrls((prev) =>
        prev.map((u) => (u.id === id || u.shortCode === id ? { ...u, isActive: currentActive } : u))
      );
      alert(res.error || 'Failed to toggle link status.');
    }
  };

  const handleUrlUpdated = (updatedUrl) => {
    setUrls((prev) =>
      prev.map((u) =>
        u.id === updatedUrl.id || u.shortCode === updatedUrl.shortCode ? { ...u, ...updatedUrl } : u
      )
    );
  };

  const handleConfirmDelete = async (id) => {
    setDeleting(true);
    const res = await deleteUrl(id);
    setDeleting(false);

    if (res.success) {
      setUrls((prev) => prev.filter((u) => u.id !== id && u.shortCode !== id));
      setDeleteModalOpen(false);
      setSelectedUrlForDelete(null);
    } else {
      alert(res.error || 'Failed to delete URL.');
    }
  };

  // Combined status + search filter
  const filteredUrls = urls.filter((item) => {
    // Status filter
    if (statusFilter === 'active' && item.isActive === false) return false;
    if (statusFilter === 'paused' && item.isActive !== false) return false;
    if (statusFilter === 'expired') {
      const isExpired = item.expiresAt && new Date() > new Date(item.expiresAt);
      if (!isExpired) return false;
    }

    // Text search (also searches tags)
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.originalUrl.toLowerCase().includes(q) ||
      item.shortUrl.toLowerCase().includes(q) ||
      (item.shortCode && item.shortCode.toLowerCase().includes(q)) ||
      (Array.isArray(item.tags) && item.tags.some((tag) => tag.toLowerCase().includes(q)))
    );
  });

  // Status filter counts
  const counts = {
    all: urls.length,
    active: urls.filter((u) => u.isActive !== false).length,
    paused: urls.filter((u) => u.isActive === false).length,
    expired: urls.filter((u) => u.expiresAt && new Date() > new Date(u.expiresAt)).length,
  };

  return (
    <PageContainer>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
        {/* Page Header */}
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
            <h1
              className="mono-label"
              style={{ fontSize: '1.6rem', color: 'var(--text-inverse)', margin: 0 }}
            >
              MY URLs
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-inverse-muted)', marginTop: '0.2rem' }}>
              Manage, edit, pause, track QR codes, and inspect your active shortened links.
            </p>
          </div>

          <Button
            variant="primary"
            onClick={() => navigate('/')}
            icon={Plus}
          >
            NEW URL
          </Button>
        </div>

        {/* Filters & Search */}
        {urls.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {/* Status Filter Buttons */}
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {STATUS_FILTERS.map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setStatusFilter(filter)}
                  style={{
                    padding: '0.3rem 0.85rem',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.75rem',
                    fontWeight: '700',
                    letterSpacing: '0.03em',
                    borderRadius: 'var(--radius-sm)',
                    cursor: 'pointer',
                    border: '1px solid',
                    backgroundColor: statusFilter === filter ? 'var(--accent)' : 'var(--surface-secondary)',
                    color: statusFilter === filter ? '#FFFFFF' : 'var(--text-secondary)',
                    borderColor: statusFilter === filter ? 'var(--accent)' : 'var(--border-card)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {filter.toUpperCase()}
                  <span
                    style={{
                      marginLeft: '0.4rem',
                      fontSize: '0.65rem',
                      opacity: 0.75,
                    }}
                  >
                    ({counts[filter]})
                  </span>
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div style={{ width: '100%', maxWidth: '480px' }}>
              <Input
                placeholder="Search by URL, alias, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                icon={Search}
              />
            </div>
          </div>
        )}

        {/* Main Content States */}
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
              LOADING DASHBOARD...
            </span>
          </div>
        ) : error ? (
          <ErrorMessage message={error} onRetry={fetchUrls} />
        ) : urls.length === 0 ? (
          <EmptyState
            title="No shortened URLs yet"
            description="Create your first short URL with custom alias, expiration, and QR code to get started."
            actionText="CREATE URL"
            onAction={() => navigate('/')}
            icon={Link2}
          />
        ) : filteredUrls.length === 0 ? (
          <EmptyState
            title="No matching URLs found"
            description={
              searchQuery
                ? `No results matching "${searchQuery}". Try a different keyword.`
                : `No ${statusFilter} links found.`
            }
            actionText={searchQuery ? 'CLEAR SEARCH' : 'SHOW ALL'}
            onAction={() => {
              setSearchQuery('');
              setStatusFilter('all');
            }}
          />
        ) : (
          <UrlTable
            urls={filteredUrls}
            onDeleteClick={handleOpenDeleteModal}
            onEditClick={handleOpenEditModal}
            onQrClick={handleOpenQrModal}
            onToggleClick={handleToggleStatus}
          />
        )}

        {/* Delete Confirmation Modal */}
        <DeleteUrlModal
          isOpen={deleteModalOpen}
          onClose={() => {
            setDeleteModalOpen(false);
            setSelectedUrlForDelete(null);
          }}
          onConfirm={handleConfirmDelete}
          urlItem={selectedUrlForDelete}
          loading={deleting}
        />

        {/* Edit Link Settings Modal */}
        <EditUrlModal
          isOpen={editModalOpen}
          onClose={() => {
            setEditModalOpen(false);
            setSelectedUrlForEdit(null);
          }}
          urlItem={selectedUrlForEdit}
          onUpdated={handleUrlUpdated}
        />

        {/* QR Code Generator Modal */}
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

export default MyUrls;
