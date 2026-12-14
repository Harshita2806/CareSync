import React from 'react';

export const Logo = ({ size = 'default', showBadge = false, className = '' }) => {
  const isSmall = size === 'sm';
  const isLarge = size === 'lg';

  const iconDimensions = isSmall ? 'w-7 h-7' : isLarge ? 'w-11 h-11' : 'w-9 h-9';
  const titleSize = isSmall ? 'text-base' : isLarge ? 'text-2xl' : 'text-xl';

  return (
    <div className={`flex items-center gap-2.5 group select-none ${className}`}>
      <div
        className={`relative ${iconDimensions} rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 shadow-sm`}
        style={{
          backgroundColor: 'var(--accent-soft)',
          border: '1px solid var(--border-soft)'
        }}
      >
        <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-5 h-5">
          <path
            d="M8 16C8 11.5817 11.5817 8 16 8C19.1866 8 21.9511 9.86384 23.2388 12.5641"
            stroke="var(--accent)"
            strokeWidth="2.6"
            strokeLinecap="round"
            className="transition-transform duration-500 origin-center group-hover:rotate-45"
          />
          <path
            d="M24 16C24 20.4183 20.4183 24 16 24C12.8134 24 10.0489 22.1362 8.7612 19.4359"
            stroke="var(--accent)"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeOpacity="0.45"
          />
          <circle cx="16" cy="16" r="2.6" fill="var(--accent)" />
        </svg>
      </div>

      <div className="flex flex-col">
        <div className="flex items-center gap-1.5 font-serif leading-none">
          <span
            className={`font-bold tracking-tight ${titleSize}`}
            style={{ color: 'var(--text-main)' }}
          >
            Care<span style={{ color: 'var(--accent)' }} className="italic font-extrabold">Sync</span>
          </span>
          {showBadge && (
            <span
              className="px-2 py-0.5 rounded-full text-[9px] font-sans font-semibold tracking-wider uppercase"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent-ink)'
              }}
            >
              Health
            </span>
          )}
        </div>
        {!isSmall && (
          <span
            className="text-[10px] font-sans font-medium tracking-wide mt-0.5"
            style={{ color: 'var(--text-muted)' }}
          >
            Personal Health OS
          </span>
        )}
      </div>
    </div>
  );
};
