import React from 'react';

const Logo = ({ size = 'medium' }) => {
  const sizes = {
    small: { width: '24px', height: '24px', fontSize: '1rem' },
    medium: { width: '32px', height: '32px', fontSize: '1.2rem' },
    large: { width: '48px', height: '48px', fontSize: '1.5rem' }
  };

  const currentSize = sizes[size];

  return (
    <div className="logo-container" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
      <div 
        className="logo-icon"
        style={{
          width: currentSize.width,
          height: currentSize.height,
          background: 'var(--primary-gradient)',
          borderRadius: 'var(--radius-lg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          boxShadow: 'var(--shadow-md)',
        }}
      >
        <svg 
          width="20" 
          height="20" 
          viewBox="0 0 24 24" 
          fill="none" 
          xmlns="http://www.w3.org/2000/svg"
          style={{ filter: 'brightness(0) invert(1)' }}
        >
          <path 
            d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" 
            stroke="currentColor" 
            strokeWidth="2" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span 
        className="logo-text"
        style={{
          fontSize: currentSize.fontSize,
          fontWeight: '700',
          background: 'var(--primary-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          letterSpacing: '-0.025em',
        }}
      >
        Chatty
      </span>
    </div>
  );
};

export default Logo;