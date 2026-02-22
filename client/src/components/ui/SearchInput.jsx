import React from 'react';
import Icon from './Icon';

export default function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
  className = ''
}) {
  return (
    <div className={`search-input ${className}`}>
      <Icon name="search" size={16} className="search-icon" />
      <input
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="search-field"
      />
      {value && onClear && (
        <button className="search-clear" onClick={onClear}>
          <Icon name="x" size={14} />
        </button>
      )}
    </div>
  );
}