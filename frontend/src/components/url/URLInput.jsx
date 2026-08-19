import React, { useState } from 'react';
import { Link, Sparkles } from 'lucide-react';
import Input from '../common/Input';
import Button from '../common/Button';
import ErrorMessage from '../common/ErrorMessage';
import { isValidUrl } from '../../utils/validation';

const URLInput = ({ onShorten, loading = false }) => {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const trimmed = url.trim();

    if (!trimmed) {
      setError('Please enter a URL.');
      return;
    }

    if (!isValidUrl(trimmed)) {
      setError('Please enter a valid URL.');
      return;
    }

    onShorten(trimmed);
  };

  return (
    <form onSubmit={handleSubmit} style={{ width: '100%' }}>
      <div
        className="precision-card"
        style={{
          padding: '1.75rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          backgroundColor: 'var(--surface)',
        }}
      >
        <Input
          label="LONG URL"
          badgeTag="01"
          placeholder="Paste your long URL here (e.g. https://example.com/very-long-link...)"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError('');
          }}
          disabled={loading}
          icon={Link}
        />

        {error && <ErrorMessage message={error} />}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
          icon={Sparkles}
        >
          {loading ? 'SHORTENING...' : 'SHORTEN URL'}
        </Button>
      </div>
    </form>
  );
};

export default URLInput;
