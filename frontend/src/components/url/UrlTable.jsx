import React from 'react';
import UrlRow from './UrlRow';

const UrlTable = ({ urls = [], onDeleteClick, onEditClick, onQrClick, onToggleClick }) => {
  if (!urls || urls.length === 0) return null;

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '100%',
      }}
    >
      {urls.map((item) => (
        <UrlRow
          key={item.id || item.shortCode}
          urlItem={item}
          onDeleteClick={onDeleteClick}
          onEditClick={onEditClick}
          onQrClick={onQrClick}
          onToggleClick={onToggleClick}
        />
      ))}
    </div>
  );
};

export default UrlTable;
