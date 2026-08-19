import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from '../common/Modal';
import Button from '../common/Button';

const DeleteUrlModal = ({ isOpen, onClose, onConfirm, urlItem, loading = false }) => {
  if (!urlItem) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Delete this URL?">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.85rem',
            padding: '1rem',
            backgroundColor: 'var(--error-bg)',
            border: '1px solid var(--error)',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <AlertTriangle size={22} color="var(--error)" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <p style={{ fontSize: '0.9rem', color: 'var(--error)', fontWeight: '600' }}>
              Delete link permanently?
            </p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-primary)', marginTop: '0.25rem' }}>
              Are you sure you want to delete <strong style={{ fontFamily: 'var(--font-mono)' }}>{urlItem.shortUrl}</strong>? This action cannot be undone.
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.5rem' }}>
          <Button variant="secondary" onClick={onClose} disabled={loading}>
            CANCEL
          </Button>

          <Button variant="danger" onClick={() => onConfirm(urlItem.id)} loading={loading}>
            DELETE
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default DeleteUrlModal;
