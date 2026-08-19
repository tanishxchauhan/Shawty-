import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Link2 } from 'lucide-react';
import PageContainer from '../../components/layout/PageContainer';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import UrlTable from '../../components/url/UrlTable';
import DeleteUrlModal from '../../components/url/DeleteUrlModal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import { getMyUrls, deleteUrl } from '../../services/api';

const MyUrls = () => {
  const navigate = useNavigate();

  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Delete modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedUrlForDelete, setSelectedUrlForDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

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

  // Search filter
  const filteredUrls = urls.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      item.originalUrl.toLowerCase().includes(q) ||
      item.shortUrl.toLowerCase().includes(q) ||
      (item.shortCode && item.shortCode.toLowerCase().includes(q))
    );
  });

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
              Manage, track, and inspect your active shortened links.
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

        {/* Search & Filter bar */}
        {urls.length > 0 && (
          <div style={{ width: '100%', maxWidth: '480px' }}>
            <Input
              placeholder="Search by short URL or target link..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={Search}
            />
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
            description="Create your first short URL to get started."
            actionText="CREATE URL"
            onAction={() => navigate('/')}
            icon={Link2}
          />
        ) : filteredUrls.length === 0 ? (
          <EmptyState
            title="No matching URLs found"
            description={`No results matching "${searchQuery}". Try a different keyword.`}
            actionText="CLEAR SEARCH"
            onAction={() => setSearchQuery('')}
          />
        ) : (
          <UrlTable urls={filteredUrls} onDeleteClick={handleOpenDeleteModal} />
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
      </div>
    </PageContainer>
  );
};

export default MyUrls;
